package io.wulfcodes.wulfsms.activities;

import androidx.appcompat.app.AppCompatActivity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import com.google.firebase.messaging.FirebaseMessaging;

import io.wulfcodes.wulfsms.AppConstants;
import io.wulfcodes.wulfsms.R;
import io.wulfcodes.wulfsms.WulfSMSUtils;

public class MainActivity extends AppCompatActivity {

    private static final String TAG = "MainActivity";
    private TextView tvToken;
    private Button btnCopyToken;
    private Button btnGrantPermission;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        tvToken = findViewById(R.id.tvToken);
        btnCopyToken = findViewById(R.id.btnCopyToken);
        btnGrantPermission = findViewById(R.id.btnGrantPermission);

        setupPermissions();
        fetchFCMToken();

        btnCopyToken.setOnClickListener(v -> {
            String token = tvToken.getText().toString();
            if (!token.isEmpty() && !token.startsWith("Error") && !token.startsWith("Fetching")) {
                ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                ClipData clip = ClipData.newPlainText("FCM Token", token);
                clipboard.setPrimaryClip(clip);
                Toast.makeText(this, "Token Copied!", Toast.LENGTH_SHORT).show();
            }
        });
        
        btnGrantPermission.setOnClickListener(v -> {
             requestPermissions(AppConstants.requiredPermissions, 0);
        });
    }

    private void setupPermissions() {
        if (!WulfSMSUtils.isPermissionGranted(this, android.Manifest.permission.SEND_SMS)) {
            btnGrantPermission.setVisibility(View.VISIBLE);
            requestPermissions(AppConstants.requiredPermissions, 0);
        } else {
            btnGrantPermission.setVisibility(View.GONE);
        }
    }
    
    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        setupPermissions(); // Re-check permissions
    }

    private void fetchFCMToken() {
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful()) {
                Log.e(TAG, "Fetching FCM registration token failed", task.getException());
                tvToken.setText("Error fetching token");
                return;
            }
            String token = task.getResult();
            tvToken.setText(token);
            Log.d(TAG, "FCM Token: " + token);
        });
    }
}
