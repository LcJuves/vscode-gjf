import * as assert from 'assert';
import * as path from 'path';
import { resolveFormatterPath } from '../../extension';

suite('Formatter paths', () => {
	const folder = path.resolve('workspace with spaces');

	test('resolves the workspace variable with either separator', () => {
		const jar = path.join(folder, 'lib', 'formatter.jar');
		assert.strictEqual(resolveFormatterPath('${workspaceFolder}/lib/formatter.jar', folder), jar);
		assert.strictEqual(resolveFormatterPath('${workspaceFolder}\\lib/formatter.jar', folder), jar);
	});

	test('resolves a relative executable in the supplied folder', () => {
		const other = path.resolve('other');
		assert.strictEqual(resolveFormatterPath('jdk/bin/java.exe', other), path.join(other, 'jdk', 'bin', 'java.exe'));
	});

	test('only absolute paths work without a workspace folder', () => {
		const jar = path.join(folder, 'formatter.jar');
		assert.strictEqual(resolveFormatterPath(jar), jar);
		assert.throws(() => resolveFormatterPath('formatter.jar'), /workspace folder/);
	});
});
