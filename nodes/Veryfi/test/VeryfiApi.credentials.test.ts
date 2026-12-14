import type { IDataObject, INodeTypes } from 'n8n-workflow';
import { Workflow } from 'n8n-workflow';

import { VeryfiApi } from '../../../credentials/VeryfiApi.credentials';

const stubNodeType = { description: { properties: [] } };
const nodeTypes = {
	getByName: () => stubNodeType,
	getByNameAndVersion: () => stubNodeType,
	getKnownTypes: () => ({}),
} as unknown as INodeTypes;

const workflow = new Workflow({
	nodes: [
		{ id: '1', name: 'Node', type: 'test', typeVersion: 1, position: [0, 0], parameters: {} },
	],
	connections: {},
	active: false,
	nodeTypes,
});

const headers = (
	new VeryfiApi().authenticate as { properties: { headers: Record<string, string> } }
).properties.headers;

// Resolve a header expression the same way n8n does for generic credential auth.
function resolveHeader(name: string, credentials: IDataObject): unknown {
	return workflow.expression.getParameterValue(headers[name], null, 0, 0, 'Node', [], 'manual', {
		$credentials: credentials,
	} as IDataObject);
}

describe('VeryfiApi credential headers', () => {
	it('sends Bearer auth for client-scoped vrfk_ keys without a username', () => {
		expect(resolveHeader('Authorization', { clientId: 'cid', apiKey: 'vrfk_abc123' })).toBe(
			'Bearer vrfk_abc123',
		);
		expect(
			resolveHeader('Authorization', { clientId: 'cid', apiKey: 'vrfk_abc123', username: 'bob' }),
		).toBe('Bearer vrfk_abc123');
	});

	it('keeps the legacy apikey format for other keys', () => {
		expect(
			resolveHeader('Authorization', { clientId: 'cid', apiKey: 'legacy123', username: 'bob' }),
		).toBe('apikey bob:legacy123');
	});

	it('matches the vrfk_ prefix exactly (case-sensitive)', () => {
		expect(
			resolveHeader('Authorization', { clientId: 'cid', apiKey: 'VRFK_abc', username: 'bob' }),
		).toBe('apikey bob:VRFK_abc');
	});

	it('always sends CLIENT-ID', () => {
		expect(resolveHeader('CLIENT-ID', { clientId: 'cid', apiKey: 'vrfk_abc123' })).toBe('cid');
	});
});
