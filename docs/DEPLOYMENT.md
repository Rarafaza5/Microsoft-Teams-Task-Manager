# Deployment Guide

This guide covers deploying the Microsoft 365 Teams Task Manager to production.

## Prerequisites

- Azure subscription
- Domain name (or use Azure provided domains)
- Node.js 18+ installed locally
- Git installed

## Deployment Options

### Option 1: Azure App Service (Recommended)

#### Backend Deployment

1. **Create Azure App Service**
```bash
az group create --name TaskManagerRG --location eastus
az appservice plan create --name TaskManagerPlan --resource-group TaskManagerRG --sku B1 --is-linux
az webapp create --resource-group TaskManagerRG --plan TaskManagerPlan --name your-app-name --runtime "NODE|18-lts"
```

2. **Configure Environment Variables**
```bash
az webapp config appsettings set --resource-group TaskManagerRG --name your-app-name --settings \
  AZURE_CLIENT_ID="your-client-id" \
  AZURE_CLIENT_SECRET="your-client-secret" \
  AZURE_TENANT_ID="your-tenant-id" \
  SESSION_SECRET="your-random-secret" \
  NODE_ENV="production"
```

3. **Deploy Code**
```bash
cd backend
npm run build
az webapp deployment source config-zip --resource-group TaskManagerRG --name your-app-name --src dist.zip
```

#### Frontend Deployment

1. **Build Frontend**
```bash
cd frontend
npm run build
```

2. **Deploy to Azure Static Web Apps**
```bash
az staticwebapp create \
  --name TaskManagerFrontend \
  --resource-group TaskManagerRG \
  --source . \
  --location "East US 2" \
  --branch main \
  --app-location "frontend" \
  --output-location "build"
```

### Option 2: Docker Deployment

#### Backend Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["node", "dist/server.js"]
```

#### Deploy to Azure Container Apps

```bash
az containerapp create \
  --name taskmanager-api \
  --resource-group TaskManagerRG \
  --environment myEnvironment \
  --image your-registry.azurecr.io/taskmanager-api:latest \
  --target-port 3001 \
  --ingress external \
  --env-vars \
    AZURE_CLIENT_ID=secretref:azure-client-id \
    AZURE_CLIENT_SECRET=secretref:azure-client-secret
```

### Option 3: AWS Deployment

#### Backend on AWS Elastic Beanstalk

1. **Initialize EB**
```bash
cd backend
eb init -p node.js-18 taskmanager-api
```

2. **Create Environment**
```bash
eb create taskmanager-api-prod
```

3. **Set Environment Variables**
```bash
eb setenv AZURE_CLIENT_ID=xxx AZURE_CLIENT_SECRET=xxx
```

4. **Deploy**
```bash
eb deploy
```

#### Frontend on AWS S3 + CloudFront

1. **Build and Deploy**
```bash
cd frontend
npm run build
aws s3 sync build/ s3://your-bucket-name
```

2. **Configure CloudFront**
```bash
aws cloudfront create-distribution --origin-domain-name your-bucket-name.s3.amazonaws.com
```

## SSL/TLS Configuration

### Azure App Service
SSL is automatically provided for *.azurewebsites.net domains. For custom domains:

```bash
az webapp config ssl upload --certificate-file mycert.pfx --certificate-password mypassword --name your-app-name --resource-group TaskManagerRG
```

### Let's Encrypt (for custom servers)

```bash
sudo certbot --nginx -d your-domain.com
```

## Environment Variables for Production

### Backend
```env
AZURE_CLIENT_ID=production-client-id
AZURE_CLIENT_SECRET=production-client-secret
AZURE_TENANT_ID=production-tenant-id
REDIRECT_URI=https://your-production-domain.com/auth/callback
NODE_ENV=production
SESSION_SECRET=strong-random-secret-min-32-chars
FRONTEND_URL=https://your-frontend-domain.com
PORT=3001
```

### Frontend
```env
REACT_APP_API_URL=https://your-backend-domain.com
REACT_APP_CLIENT_ID=production-client-id
```

## Database Setup (Optional)

If using PostgreSQL:

```bash
# Azure Database for PostgreSQL
az postgres server create \
  --resource-group TaskManagerRG \
  --name taskmanager-db \
  --location eastus \
  --admin-user myadmin \
  --admin-password MyP@ssw0rd \
  --sku-name B_Gen5_1
```

Update connection string in backend environment:
```env
DATABASE_URL=postgresql://myadmin@taskmanager-db:MyP@ssw0rd@taskmanager-db.postgres.database.azure.com:5432/taskmanager?ssl=true
```

## Monitoring & Logging

### Application Insights (Azure)

```bash
az extension add -n application-insights
az monitor app-insights component create --app TaskManagerInsights --location eastus --resource-group TaskManagerRG
```

Add to your code:
```typescript
import * as appInsights from 'applicationinsights';
appInsights.setup('YOUR_INSTRUMENTATION_KEY').start();
```

### CloudWatch (AWS)

Configure in your application:
```typescript
import * as AWS from 'aws-sdk';
const cloudwatch = new AWS.CloudWatch();
```

## CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install and Build Backend
        run: |
          cd backend
          npm ci
          npm run build
      
      - name: Deploy to Azure
        uses: azure/webapps-deploy@v2
        with:
          app-name: your-app-name
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          package: backend
```

## Security Checklist

- [ ] Enable HTTPS only
- [ ] Set strong SESSION_SECRET
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Set up Azure AD app permissions correctly
- [ ] Use Azure Key Vault for secrets
- [ ] Enable Azure DDoS Protection
- [ ] Configure CSP headers
- [ ] Enable audit logging
- [ ] Set up alerts for errors

## Scaling Considerations

### Horizontal Scaling
- Use Azure App Service auto-scaling
- Configure based on CPU/Memory metrics
- Minimum 2 instances for high availability

### Vertical Scaling
- Start with Basic tier (B1)
- Upgrade to Standard (S1) for production
- Premium tier for enterprise workloads

### Session Management
For multiple instances, use Redis:
```bash
az redis create --location eastus --name taskmanager-cache --resource-group TaskManagerRG --sku Basic --vm-size c0
```

Update session configuration:
```typescript
import RedisStore from 'connect-redis';
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL
});

app.use(session({
  store: new RedisStore({ client: redisClient }),
  // ... other options
}));
```

## Backup Strategy

1. **Database Backups**
   - Enable automated backups in Azure PostgreSQL
   - Retention: 7-35 days
   - Geo-redundant backups enabled

2. **Application Code**
   - Git repository (already handled)
   - Regular releases tagged

3. **Configuration**
   - Store in Azure Key Vault
   - Document all settings

## Troubleshooting

### Common Issues

1. **Authentication Fails**
   - Verify redirect URI matches exactly
   - Check Azure AD app permissions
   - Ensure client secret hasn't expired

2. **CORS Errors**
   - Update CORS configuration in backend
   - Verify frontend URL is whitelisted

3. **Session Issues**
   - Check SESSION_SECRET is set
   - Verify cookies are being set (secure flag in production)

### Logs

Access logs:
```bash
# Azure
az webapp log tail --name your-app-name --resource-group TaskManagerRG

# AWS
eb logs
```

## Post-Deployment

1. Update Teams app manifest with production URLs
2. Update Azure AD app redirect URIs
3. Test all functionality in production
4. Monitor error rates and performance
5. Set up alerts for critical issues

## Support

For issues:
- Check application logs
- Review Azure/AWS service health
- Contact support if needed
