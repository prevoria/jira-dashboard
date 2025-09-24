# Jira Dashboard

A comprehensive web application that fetches Jira tickets from the last 365 days and displays them in a clean, interactive dashboard with filters, charts, and metrics.

## Features

- 📊 **Interactive Dashboard** with KPI cards and charts
- 🔄 **Real-time Sync** with Jira API
- 📈 **Advanced Analytics** including lead time, cycle time, and velocity
- 🔍 **Powerful Filtering** by date range, project, status, assignee, and search
- 📱 **Responsive Design** that works on all devices
- 🚀 **One-click Deployment** to Vercel

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS
- **Charts**: Recharts
- **Database**: Prisma with SQLite
- **Data Fetching**: SWR
- **Validation**: Zod
- **Testing**: Vitest, Playwright
- **Deployment**: Vercel

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo>
cd jirabridge
npm install
```

### 2. Environment Setup

Create `.env.local` with your Jira credentials:

```env
# Jira Configuration
JIRA_BASE_URL=https://jirabridge.atlassian.net
JIRA_EMAIL=sarathbabu_n@trigent.com
JIRA_API_TOKEN=ATATT3xFfGF0sgo6UStQ2EBxh3wVrukp9qAha3pLuSM95jcDrixDhyVvWhkyGVl0KKy0stmZ90gPmK5KosrD1NNyJ5uy4gQSi8aQCgLDhChbOXAN3EsKVbmgJSiy5-T66mSkHMwfaoA8Nr-FCrU_0BVgPB3f2l6H2zLakgSTkaNMBHFBzu5vod8=096180E9
JIRA_PROJECT_KEYS=ABC,DEF
JIRA_JQL_EXTRA=   # optional extra clauses
DASH_TIMEZONE=Asia/Kolkata
CACHE_TTL_MINUTES=120

# Database
DATABASE_URL="file:./dev.db"
```

### 3. Database Setup

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the dashboard.

## Getting Your Jira API Token

1. Go to [Atlassian API Tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click "Create API token"
3. Give it a label (e.g., "Jira Dashboard")
4. Copy the generated token and set it as `JIRA_API_TOKEN`

## Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `JIRA_BASE_URL` | https://jirabridge.atlassian.net | Yes |
| `JIRA_EMAIL` | Your Jira account email | Yes |
| `JIRA_API_TOKEN` | Your Jira API token | Yes |
| `JIRA_PROJECT_KEYS` | Comma-separated project keys | Yes |
| `JIRA_JQL_EXTRA` | Additional JQL clauses | No |
| `DASH_TIMEZONE` | Timezone for date display | No (default: Asia/Kolkata) |
| `CACHE_TTL_MINUTES` | Cache TTL in minutes | No (default: 120) |

### JQL Query

The app automatically builds a JQL query:
```
project in (ABC,DEF) AND created >= startOfDay(-365d) ORDER BY created DESC
```

You can add extra clauses with `JIRA_JQL_EXTRA`:
```
AND issuetype != Epic AND status != Closed
```

## Dashboard Features

### KPI Cards
- **Total Issues**: Count of all issues in the date range
- **Done %**: Percentage of completed issues
- **Avg Lead Time**: Average time from creation to resolution
- **Avg Cycle Time**: Average time in active development
- **Velocity**: Story points completed per month
- **SLA Breaches**: Count and percentage of SLA violations

### Charts
- **Issues Created vs Resolved**: Monthly trend line chart
- **Issues by Status**: Status distribution bar chart
- **Velocity by Month**: Story points completed over time
- **Bugs by Priority**: Bug priority distribution
- **Lead Time by Month**: Average lead time trends

### Data Table
- Sortable columns
- Pagination
- Click to view issue details
- Direct links to Jira

## API Endpoints

### `POST /api/sync`
Syncs issues from Jira to local database.

**Response:**
```json
{
  "success": true,
  "message": "Synced 150 issues",
  "count": 150
}
```

### `GET /api/issues`
Fetches paginated issues with filtering.

**Query Parameters:**
- `page`: Page number (default: 1)
- `pageSize`: Items per page (default: 20)
- `q`: Search query
- `project`: Project filter
- `status`: Status filter
- `assignee`: Assignee filter
- `from`: Start date
- `to`: End date

### `GET /api/stats`
Fetches aggregated statistics.

**Query Parameters:**
- `from`: Start date
- `to`: End date

## Development

### Running Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e
```

### Database Management

```bash
# Reset database
npx prisma migrate reset

# View database
npx prisma studio
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

The app will automatically:
- Install dependencies
- Generate Prisma client
- Run database migrations
- Deploy to production

### Manual Deployment

```bash
# Build the app
npm run build

# Start production server
npm start
```

## Troubleshooting

### Common Issues

1. **"Jira not configured" error**
   - Check that all required environment variables are set
   - Verify your Jira URL format (should end with `.atlassian.net`)

2. **"Connection failed" error**
   - Verify your API token is correct
   - Check that your email matches your Jira account
   - Ensure your Jira instance allows API access

3. **"Story points field not found"**
   - The app tries common field IDs (`customfield_10016`, `customfield_10021`)
   - You may need to update the code if your Jira uses different field IDs

4. **"Sprint field not found"**
   - The app looks for `customfield_10020`
   - Update the code if your Jira uses a different sprint field

### Mock Data

If Jira is not configured, the app will generate mock data so you can test the UI and functionality.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the settings page for configuration help
3. Open an issue on GitHub

---

**Happy Dashboard Building! 🚀**