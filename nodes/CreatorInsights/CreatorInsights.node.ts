import type {
  IDataObject,
  IExecuteFunctions,
  ILoadOptionsFunctions,
  INodeExecutionData,
  INodePropertyOptions,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

export class CreatorInsights implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Creator Insights',
    name: 'creatorInsights',
    icon: { light: 'file:creatorInsights.svg', dark: 'file:creatorInsights.svg' },
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description:
      'Execute all live Creator Insights MCP tools dynamically (Workspaces, Publishing, Media, Scrapers, Video Inspiration, Saved Library, Audits, and Competitor Tracking).',
    defaults: {
      name: 'Creator Insights',
    },
    usableAsTool: true,
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [
      {
        name: 'creatorInsightsApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Execute Tool',
            value: 'executeTool',
            description: 'Execute any live Creator Insights backend MCP tool from /api/v1/tools',
            action: 'Execute a tool',
          },
          {
            name: 'List Available Tools',
            value: 'listTools',
            description: 'Fetch the live catalog of Creator Insights tools and schemas',
            action: 'List available tools',
          },
          {
            name: 'Get Account Status & Credits',
            value: 'getStatus',
            description: 'Verify API key, organization details, and remaining credits',
            action: 'Get account status and credits',
          },
        ],
        default: 'executeTool',
      },
      {
        displayName: 'Tool Name or ID',
        name: 'toolName',
        type: 'options',
        typeOptions: {
          loadOptionsMethod: 'getTools',
        },
        displayOptions: {
          show: {
            operation: ['executeTool'],
          },
        },
        default: 'find_popular_videos',
        required: true,
        description: 'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
      },
      {
        displayName: 'Workspace ID or Name (Optional)',
        name: 'workspace',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['executeTool'],
          },
        },
        default: '',
        description:
          'Optional workspace ID, name, or immutable publishing key; omit to use the credential default workspace',
      },
      {
        displayName: 'Arguments (JSON)',
        name: 'argumentsJson',
        type: 'json',
        required: true,
        displayOptions: {
          show: {
            operation: ['executeTool'],
          },
        },
        default: '{}',
        description: 'JSON object matching the chosen tool schema (see https://creatorinsights.mintlify.site)',
      },
      {
        displayName: 'Platform Filter (Optional)',
        name: 'platformFilter',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['listTools'],
          },
        },
        default: '',
        description: 'Optional filter such as instagram, youtube, tiktok, linkedin, x, reddit, threads, bluesky',
      },
      {
        displayName: 'Search Query (Optional)',
        name: 'searchFilter',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['listTools'],
          },
        },
        default: '',
        description: 'Optional keyword filter matching tool names or descriptions',
      },
    ],
  };

  methods = {
    loadOptions: {
      async getTools(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
        const credentials = await this.getCredentials('creatorInsightsApi');
        const baseUrl = String(credentials.baseUrl || 'https://api.creatorinsights.in').replace(/\/+$/, '');
        const response = (await this.helpers.httpRequestWithAuthentication.call(this, 'creatorInsightsApi', {
          method: 'GET',
          url: `${baseUrl}/api/v1/tools`,
          json: true,
        })) as { tools?: Array<{ name: string; description?: string; credits?: number; group?: string }> };

        return (response.tools || []).map((tool) => ({
          name: `${tool.name}${tool.group ? ` [${tool.group}]` : ''}`,
          value: tool.name,
          description: (tool.description || '').slice(0, 180),
        }));
      },
    },
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('creatorInsightsApi');
    const baseUrl = String(credentials.baseUrl || 'https://api.creatorinsights.in').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter('operation', i) as string;

        if (operation === 'getStatus') {
          const data = await this.helpers.httpRequestWithAuthentication.call(this, 'creatorInsightsApi', {
            method: 'GET',
            url: `${baseUrl}/api/v1/me`,
            json: true,
          });
          returnData.push({ json: data as IDataObject, pairedItem: { item: i } });
          continue;
        }

        if (operation === 'listTools') {
          const platform = (this.getNodeParameter('platformFilter', i, '') as string).trim();
          const search = (this.getNodeParameter('searchFilter', i, '') as string).trim();
          const qs: IDataObject = {};
          if (platform) qs.platform = platform;
          if (search) qs.search = search;
          const data = await this.helpers.httpRequestWithAuthentication.call(this, 'creatorInsightsApi', {
            method: 'GET',
            url: `${baseUrl}/api/v1/tools`,
            qs,
            json: true,
          });
          returnData.push({ json: data as IDataObject, pairedItem: { item: i } });
          continue;
        }

        const toolName = this.getNodeParameter('toolName', i) as string;
        const workspace = (this.getNodeParameter('workspace', i, '') as string).trim();
        const rawArgs = this.getNodeParameter('argumentsJson', i, '{}') as string | IDataObject;
        const parsedArgs: IDataObject =
          typeof rawArgs === 'string' ? (JSON.parse(rawArgs || '{}') as IDataObject) : { ...rawArgs };
        if (workspace && !parsedArgs.workspace) {
          parsedArgs.workspace = workspace;
        }

        const data = await this.helpers.httpRequestWithAuthentication.call(this, 'creatorInsightsApi', {
          method: 'POST',
          url: `${baseUrl}/api/v1/tools/${encodeURIComponent(toolName)}`,
          body: parsedArgs,
          json: true,
        });
        returnData.push({ json: data as IDataObject, pairedItem: { item: i } });
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: { error: error instanceof Error ? error.message : String(error) },
            pairedItem: { item: i },
          });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
      }
    }

    return [returnData];
  }
}
