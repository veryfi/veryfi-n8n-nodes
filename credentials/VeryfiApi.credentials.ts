import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class VeryfiApi implements ICredentialType {
	name = 'veryfiApi';

	displayName = 'Veryfi API';

	documentationUrl = 'https://github.com/veryfi/n8n-nodes-veryfi';

	icon: Icon = 'file:icons/veryfi.svg';

	properties: INodeProperties[] = [
		{
			displayName: 'Client ID',
			name: 'clientId',
			type: 'string',
			default: '',
			required: true,
			description:
				'Your Veryfi <strong>CLIENT ID</strong>. Find it on the <a target="_blank" href="https://app.veryfi.com/api/settings/keys/">Keys page</a>.',
		},
		{
			displayName: 'Username',
			name: 'username',
			type: 'string',
			default: '',
			description:
				'Only needed for legacy API keys. Leave empty when using a client-scoped API key (starts with <code>vrfk_</code>). For a legacy key, enter your Veryfi <strong>USERNAME</strong>; it is used only as part of the API authorization header (not as a domain or subdomain) and cannot contain spaces or colons.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Your Veryfi <strong>API KEY</strong>. Recommended: a client-scoped key (starts with <code>vrfk_</code>), which needs no username. Legacy keys also work together with the Username field. Find your keys on the <a target="_blank" href="https://app.veryfi.com/api/settings/keys/">Keys page</a>.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'CLIENT-ID': '={{$credentials?.clientId}}',
				// Client-scoped keys (prefix "vrfk_") use Bearer auth with no username;
				// legacy keys keep the "apikey <username>:<key>" format.
				Authorization:
					'={{ String($credentials?.apiKey ?? "").startsWith("vrfk_") ? "Bearer " + $credentials.apiKey : "apikey " + $credentials?.username + ":" + $credentials?.apiKey }}',
				Accept: 'application/json',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.veryfi.com',
			url: '/api/v8/partner/documents/schema/',
			method: 'GET',
		},
	};
}
