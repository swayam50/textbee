import { HttpException, HttpStatus, Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Device, DeviceDocument } from './schemas/device.schema'
import { Model } from 'mongoose'
import * as firebaseAdmin from 'firebase-admin'
import {
  RegisterDeviceInputDTO,
  SendSMSInputDTO,
  UpdateSMSStatusDTO,
} from './gateway.dto'
import { SMS } from './schemas/sms.schema'
import { Message } from 'firebase-admin/messaging'

@Injectable()
export class GatewayService {
  constructor(
    @InjectModel(Device.name) private deviceModel: Model<DeviceDocument>,
    @InjectModel(SMS.name) private smsModel: Model<SMS>,
  ) { }

  async registerDevice(input: RegisterDeviceInputDTO): Promise<any> {
    // Try to find existing device by unique identifiers
    const device = await this.deviceModel.findOne({
      model: input.model,
      buildId: input.buildId,
    })

    if (device) {
      // Update existing
      return await this.deviceModel.findByIdAndUpdate(
        device._id,
        { ...input, enabled: true },
        { new: true }
      )
    } else {
      // Create new
      return await this.deviceModel.create(input)
    }
  }

  async sendSMS(deviceId: string, smsData: SendSMSInputDTO): Promise<any> {
    const device = await this.deviceModel.findById(deviceId)

    if (!device?.enabled) {
      throw new HttpException('Device not enabled', HttpStatus.BAD_REQUEST)
    }

    const message = smsData.message || smsData.smsBody
    const recipients = smsData.recipients || smsData.receivers

    if (!message || !recipients || recipients.length === 0) {
      throw new HttpException('Invalid payload', HttpStatus.BAD_REQUEST)
    }

    const fcmMessages: Message[] = []

    for (let recipient of recipients) {
      // Cleanup number
      recipient = recipient.replace(/\s+/g, "")

      // Log in DB
      const sms = await this.smsModel.create({
        device: device._id,
        message: message,
        type: 'sent', // Hardcoded string instead of Enum to simplify imports
        recipient,
        requestedAt: new Date(),
        status: 'pending',
      })

      // Prepare payload for Android
      const payload = {
        smsId: sms._id.toString(),
        message,
        recipients: [recipient],
        smsBody: message, // Legacy support
      }

      fcmMessages.push({
        data: { smsData: JSON.stringify(payload) },
        token: device.fcmToken,
        android: { priority: 'high' },
      })
    }

    // Send via Firebase
    try {
      const response = await firebaseAdmin.messaging().sendEach(fcmMessages)

      // Update stats
      if (response.successCount > 0) {
        await this.deviceModel.findByIdAndUpdate(deviceId, {
          $inc: { sentSMSCount: response.successCount }
        })
      }

      return response
    } catch (e) {
      throw new HttpException(
        'Failed to send FCM message: ' + e.message,
        HttpStatus.INTERNAL_SERVER_ERROR
      )
    }
  }

  async updateSMSStatus(deviceId: string, dto: UpdateSMSStatusDTO): Promise<any> {
    const normalizedStatus = dto.status.toLowerCase()
    const updateData: any = { status: normalizedStatus }

    if (normalizedStatus === 'sent' && dto.sentAtInMillis) {
      updateData.sentAt = new Date(dto.sentAtInMillis)
    } else if (normalizedStatus === 'delivered' && dto.deliveredAtInMillis) {
      updateData.deliveredAt = new Date(dto.deliveredAtInMillis)
    } else if (normalizedStatus === 'failed') {
      updateData.failedAt = new Date(dto.failedAtInMillis || Date.now())
      updateData.errorCode = dto.errorCode
      updateData.errorMessage = dto.errorMessage
    }

    return await this.smsModel.findByIdAndUpdate(
      dto.smsId,
      { $set: updateData },
      { new: true }
    )
  }
}
