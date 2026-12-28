# Voice Ordering POC (React Native)

A proof-of-concept mobile app for hands-free shopping: speak a command, the app recognises it on the device and updates the cart.

## What it does
- Speech-to-text with `@react-native-voice/voice` (en-US)
- Product list, cart and running total (₹)
- Place an order and keep an order history
- TypeScript, Jest test setup

## Tech
React Native 0.84, TypeScript, `@react-native-voice/voice`, Jest

## Run it
```sh
npm install
npm start                 # Metro dev server
npm run android           # or: npm run ios (run `bundle exec pod install` in ios/ first)
```
Microphone and speech-recognition permissions are required on the device.

## Notes
- Command handling in this repo is local and rule-based. There is no backend or LLM call.
- Possible next steps: LLM-based intent parsing, a Spring Boot backend for products and orders, and voice feedback (text-to-speech).
