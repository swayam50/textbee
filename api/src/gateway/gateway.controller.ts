import {
  Body,
  Controller,
  Param,
  Post,
  Patch,
} from '@nestjs/common'
import {
  RegisterDeviceInputDTO,
  SendSMSInputDTO,
  UpdateSMSStatusDTO,
} from './gateway.dto'
import { GatewayService } from './gateway.service'

@Controller('gateway')
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) { }

  @Post('/devices')
  async registerDevice(@Body() input: RegisterDeviceInputDTO) {
    const data = await this.gatewayService.registerDevice(input)
    return { data }
  }

  @Post('/devices/:id/send-sms')
  async sendSMS(
    @Param('id') deviceId: string,
    @Body() smsData: SendSMSInputDTO,
  ) {
    const data = await this.gatewayService.sendSMS(deviceId, smsData)
    return { data }
  }

  @Patch('/devices/:id/sms-status')
  async updateSMSStatus(
    @Param('id') deviceId: string,
    @Body() dto: UpdateSMSStatusDTO,
  ) {
    const data = await this.gatewayService.updateSMSStatus(deviceId, dto)
    return { data }
  }
}
