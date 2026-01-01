const { GoogleAuth } = require('google-auth-library');
const path = require('path');
const fs = require('fs');

async function main() {
    const keyPath = path.join(__dirname, 'service-account.json');

    if (!fs.existsSync(keyPath)) {
        console.error('❌ Error: "service-account.json" not found in this folder.');
        console.error('👉 Please download your Service Account Key from Firebase Console -> Project Settings -> Service Accounts');
        console.error('👉 Rename it to "service-account.json" and place it here: ' + keyPath);
        return;
    }

    try {
        const auth = new GoogleAuth({
            keyFile: keyPath,
            scopes: ['https://www.googleapis.com/auth/firebase.messaging']
        });
        const client = await auth.getClient();
        const token = await client.getAccessToken();
        console.log('\n✅ Bearer Access Token:');
        console.log(token.token);
        console.log('\n(This token expires in about 1 hour)');
    } catch (error) {
        console.error('Error generating token:', error.message);
    }
}

main();
