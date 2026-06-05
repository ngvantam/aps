# APS Revit Viewer - Production Architecture

Production-ready architecture for viewing Revit (.rvt), DWG, and IFC files using Autodesk Platform Services (APS).

## Architecture Overview

```
Revit File (.rvt)
        ↓
Upload
        ↓
NodeJS Backend
        ↓
APS (Autodesk Platform Services)
        ↓
Convert to SVF2
        ↓
Viewer ReactJS
        ↓
Flutter WebView
```

## Project Structure

```
.
├── aps-backend/          # NodeJS Backend API
│   ├── src/
│   │   ├── controllers/  # API controllers
│   │   ├── services/     # APS service integration
│   │   ├── routes/       # API routes
│   │   └── app.js        # Express app
│   ├── package.json
│   └── .env.example
│
├── aps-viewer-web/       # ReactJS Viewer
│   ├── src/
│   │   ├── components/   # Viewer component
│   │   ├── pages/        # Home page
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
│
└── aps_mobile/           # Flutter Mobile App
    ├── lib/
    │   ├── main.dart     # App entry point
    │   └── viewer_page.dart  # WebView page
    └── pubspec.yaml
```

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Flutter SDK (v3.9.2 or higher)
- Autodesk Platform Services (APS) account
- APS Client ID and Client Secret

## Setup Instructions

### 1. Get APS Credentials

1. Go to [APS Developer Portal](https://developer.autodesk.com/)
2. Create an account or sign in
3. Create a new app to get:
   - Client ID
   - Client Secret
4. Note: Make sure to enable the following scopes:
   - `data:read`
   - `data:write`
   - `bucket:create`
   - `bucket:read`

### 2. Backend Setup (NodeJS)

```bash
cd aps-backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env with your APS credentials
# CLIENT_ID=your_client_id_here
# CLIENT_SECRET=your_client_secret_here
# BUCKET_KEY=aps-models-bucket
# PORT=3000

# Start development server
npm run dev

# Or start production server
npm start
```

Backend will run on `http://localhost:3000`

### 3. ReactJS Viewer Setup

```bash
cd aps-viewer-web

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

React viewer will run on `http://localhost:5173` (Vite default)

### 4. Flutter Mobile Setup

```bash
cd aps_mobile

# Install dependencies
flutter pub get

# Run on emulator/device
flutter run

# Build APK
flutter build apk

# Build iOS
flutter build ios
```

**Important**: Update the viewer URL in `lib/viewer_page.dart`:
```dart
// For development
String url = 'http://localhost:5173';

// For production (deploy your React app and use the deployed URL)
String url = 'https://your-deployed-url.com';
```

## API Endpoints

### Backend API (NodeJS)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/token` | Get APS access token |
| POST | `/api/upload` | Upload RVT/DWG/IFC file |
| GET | `/api/status/:urn` | Get translation status |
| GET | `/api/models` | List all uploaded models |
| GET | `/health` | Health check |

### Upload Example

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@model.rvt"
```

Response:
```json
{
  "message": "File uploaded and translation job submitted",
  "urn": "base64-encoded-urn",
  "objectId": "object-id",
  "filename": "model.rvt"
}
```

## Usage

### Web Viewer

1. Start the backend: `cd aps-backend && npm run dev`
2. Start the React viewer: `cd aps-viewer-web && npm run dev`
3. Open `http://localhost:5173` in your browser
4. Upload a Revit file or enter a URN directly
5. Wait for translation to complete
6. View the 3D model

### Mobile App

1. Deploy your React viewer to a hosting service (Vercel, Netlify, etc.)
2. Update the URL in `lib/viewer_page.dart`
3. Build and run the Flutter app
4. Tap "Open Viewer" to load the web viewer

## File Support

- **Revit**: `.rvt` files
- **AutoCAD**: `.dwg` files
- **IFC**: `.ifc` files

## Translation Process

1. File uploaded to backend
2. Backend uploads to APS Object Storage
3. Backend submits translation job to APS
4. APS converts file to SVF2 format
5. Translation status polled until complete
6. Viewer loads the translated model

## Environment Variables

### Backend (.env)

```
CLIENT_ID=your_aps_client_id
CLIENT_SECRET=your_aps_client_secret
BUCKET_KEY=aps-models-bucket
PORT=3000
```

## Troubleshooting

### Backend Issues

- **Token error**: Verify CLIENT_ID and CLIENT_SECRET are correct
- **Upload error**: Check file size (max 500MB) and file type
- **Translation failed**: Check APS console for detailed error logs

### React Viewer Issues

- **Viewer not loading**: Check that backend is running
- **CORS error**: Ensure backend CORS is configured correctly
- **Token error**: Verify `/api/token` endpoint is accessible

### Flutter Issues

- **WebView not loading**: 
  - For Android: Add `android:usesCleartextTraffic="true"` in `AndroidManifest.xml` for HTTP
  - For iOS: Configure ATS settings in `Info.plist`
- **Connection refused**: Ensure React app is deployed and accessible

## Production Deployment

### Backend

- Use PM2 for process management: `pm2 start src/app.js`
- Set up environment variables on your server
- Use HTTPS with a reverse proxy (nginx)
- Implement rate limiting and authentication

### React Viewer

- Deploy to Vercel, Netlify, or your own server
- Update CORS settings in backend to allow production domain
- Use environment variables for API URL

### Flutter

- Update the viewer URL to production URL
- Sign your app for distribution
- Submit to App Store/Google Play

## Security Considerations

- Never commit `.env` files to version control
- Use HTTPS in production
- Implement authentication for the backend
- Validate file uploads on the server
- Use API keys or OAuth for additional security

## License

This project is provided as-is for educational and development purposes.

## Support

For APS-related issues, refer to:
- [APS Documentation](https://aps.autodesk.com/)
- [APS Forum](https://aps.autodesk.com/forum)
- [APS GitHub](https://github.com/autodesk-platform-services)
