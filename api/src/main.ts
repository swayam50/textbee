import 'dotenv/config'
import * as crypto from 'crypto'
import { VersioningType, Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import * as firebase from 'firebase-admin'

if (typeof globalThis.crypto === 'undefined') {
  globalThis.crypto = crypto as any
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const PORT = process.env.PORT || 3001

  app.setGlobalPrefix('api')
  app.enableVersioning({
    defaultVersion: '1',
    type: VersioningType.URI,
  })

  // Initialize Firebase
  const firebaseConfig = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  }

  try {
    firebase.initializeApp({
      credential: firebase.credential.cert(firebaseConfig),
    })
    Logger.log('Firebase initialized successfully')
  } catch (error) {
    Logger.error('Firebase initialization failed', error)
  }

  app.enableCors()
  await app.listen(PORT)
  Logger.log(`Server running on port ${PORT}`)
}
bootstrap()
