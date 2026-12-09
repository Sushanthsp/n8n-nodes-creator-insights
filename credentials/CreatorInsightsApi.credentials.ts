import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  Icon,
  INodeProperties,
} from 'n8n-workflow';

export class CreatorInsightsApi implements ICredentialType {
  name = 'creatorInsightsApi';
  displayName = 'Creator Insights API';
  icon: Icon = { light: 'file:creatorInsights.svg', dark: 'file:creatorInsights.svg' };
  documentationUrl = 'https://creatorinsights.mintlify.site/authentication';

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Generate an n8n or MCP key at https://dashboard.creatorinsights.in/apps/mcp',
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://api.creatorinsights.in',
      required: true,
      description: 'Creator Insights API base URL (default: https://api.creatorinsights.in)',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        'x-api-key': '={{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/api/v1/me',
      method: 'GET',
    },
  };
}
