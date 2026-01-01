package io.wulfcodes.wulfsms.receivers;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.SmsManager;
import android.util.Log;

public class SMSStatusReceiver extends BroadcastReceiver {
    private static final String TAG = "SMSStatusReceiver";
    
    public static final String SMS_SENT = "SMS_SENT";
    public static final String SMS_DELIVERED = "SMS_DELIVERED";
    
    @Override
    public void onReceive(Context context, Intent intent) {
        String smsId = intent.getStringExtra("sms_id");
        String action = intent.getAction();
        
        if (SMS_SENT.equals(action)) {
            Log.d(TAG, "Sent Event Received for SMS ID: " + smsId + " Code: " + getResultCode());
        } else if (SMS_DELIVERED.equals(action)) {
             Log.d(TAG, "Delivered Event Received for SMS ID: " + smsId + " Code: " + getResultCode());
        }
    }
}
