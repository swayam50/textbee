package io.wulfcodes.wulfsms.helpers;

import android.Manifest;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.telephony.SmsManager;
import android.os.Build;
import android.util.Log;

import io.wulfcodes.wulfsms.WulfSMSUtils;
import io.wulfcodes.wulfsms.receivers.SMSStatusReceiver;

import java.util.ArrayList;

public class SMSHelper {
    private static final String TAG = "SMSHelper";
    
    public static boolean sendSMS(String phoneNo, String message, String smsId, String smsBatchId, Context context) {
        if (!WulfSMSUtils.isPermissionGranted(context, Manifest.permission.SEND_SMS)) {
            Log.e(TAG, "SMS permission not granted.");
            return false;
        }
        
        try {
            SmsManager smsManager = SmsManager.getDefault();

            // createSentPendingIntent and createDeliveredPendingIntent are kept if we want local broadcast 
            // but since we removed the API callback in SMSStatusReceiver (presumably), these just fire local events.
            // We'll keep them to avoid errors if SMSStatusReceiver expects them, but we won't do anything with the result remotely.
            
            PendingIntent sentIntent = createSentPendingIntent(context, smsId, smsBatchId);
            PendingIntent deliveredIntent = createDeliveredPendingIntent(context, smsId, smsBatchId);

            ArrayList<String> parts = smsManager.divideMessage(message);
            if (parts.size() > 1) {
                ArrayList<PendingIntent> sentIntents = new ArrayList<>();
                ArrayList<PendingIntent> deliveredIntents = new ArrayList<>();
                for (int i = 0; i < parts.size(); i++) {
                    sentIntents.add(sentIntent);
                    deliveredIntents.add(deliveredIntent);
                }
                smsManager.sendMultipartTextMessage(phoneNo, null, parts, sentIntents, deliveredIntents);
            } else {
                smsManager.sendTextMessage(phoneNo, null, message, sentIntent, deliveredIntent);
            }
            
            Log.d(TAG, "SMS Sent to " + phoneNo);
            return true;
        } catch (Exception e) {
            Log.e(TAG, "Exception when sending SMS: " + e.getMessage());
            return false;
        }
    }

    private static PendingIntent createSentPendingIntent(Context context, String smsId, String smsBatchId) {
        Intent intent = new Intent(context, SMSStatusReceiver.class);
        intent.setAction(SMSStatusReceiver.SMS_SENT);
        intent.putExtra("sms_id", smsId);
        intent.putExtra("sms_batch_id", smsBatchId);
        
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            flags |= PendingIntent.FLAG_MUTABLE;
        }
        
        int requestCode = (smsId + "_sent").hashCode();
        return PendingIntent.getBroadcast(context, requestCode, intent, flags);
    }
    
    private static PendingIntent createDeliveredPendingIntent(Context context, String smsId, String smsBatchId) {
        Intent intent = new Intent(context, SMSStatusReceiver.class);
        intent.setAction(SMSStatusReceiver.SMS_DELIVERED);
        intent.putExtra("sms_id", smsId);
        intent.putExtra("sms_batch_id", smsBatchId);
        
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            flags |= PendingIntent.FLAG_MUTABLE;
        }
        
        int requestCode = (smsId + "_delivered").hashCode();
        return PendingIntent.getBroadcast(context, requestCode, intent, flags);
    }
}
