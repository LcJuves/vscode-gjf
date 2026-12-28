/**
 * Created at 2021/6/2 00:00
 * 
 * @author Liangcheng Juves
 */

// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import { execFileSync, ExecFileSyncOptionsWithStringEncoding } from 'child_process';
import * as path from 'path';
import { platform } from 'os';
import * as vscode from 'vscode';

const gjfDocumentFilter: vscode.DocumentFilter = {
	language: 'java',
	scheme: 'file'
};

export function resolveFormatterPath(value: string, folder?: string): string {
	if (path.isAbsolute(value)) {
		return value;
	}
	if (!folder) {
		throw new Error('Relative formatter paths require a workspace folder for the Java file.');
	}
	return path.resolve(folder, value.replace(/^\$\{workspaceFolder\}([\\/]+|$)/, ''));
}

class GJFDocumentRangeFormattingEditProvider implements vscode.DocumentRangeFormattingEditProvider {
	provideDocumentRangeFormattingEdits(
		document: vscode.TextDocument,
		range: vscode.Range,
		_options: vscode.FormattingOptions,
		_token: vscode.CancellationToken
	): vscode.ProviderResult<vscode.TextEdit[]> {
		if (range.isEmpty) {
			return Promise.resolve([]);
		}

		try {
			let _stdout = _execGJFJarSync(document, false);
			return Promise.resolve([vscode.TextEdit.replace(range, _stdout)]);
		} catch (e) {
			vscode.window.showErrorMessage(`Run vscode-gjf with error: ${e}`);
			return Promise.reject(e);
		}
	}
}


function _execGJFJarSync(document: vscode.TextDocument, importsOnly: boolean): string {
	const config = workspaceConfigurationOf('vscode-gjf', document.uri);
	const folder = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;
	const windows = platform() === 'win32';
	const jarSetting = windows ? 'win32ExecJarPath' : 'execJarPath';
	const jar = config.get<string>(jarSetting, '');
	if (!jar.trim()) {
		throw new Error(`vscode-gjf.${jarSetting} is not defined`);
	}
	const java = windows ? config.get<string>('win32JavaPath', 'java') : 'java';
	const executable = !java.trim() || java === 'java' ? 'java' : resolveFormatterPath(java, folder);
	const args = ['-jar', resolveFormatterPath(jar, folder),
		importsOnly ? '--fix-imports-only' : '--skip-removing-unused-imports'];
	if (!importsOnly && config.get<boolean>('useAOSPStyle')) {
		args.push('--aosp');
	}
	args.push('-');
	return execFileSync(executable, args, {
		encoding: workspaceConfigurationOf('files', document.uri).get('encoding') as string,
		input: document.getText(),
		windowsHide: true
	} as ExecFileSyncOptionsWithStringEncoding);
}


function rangeOfDocument(document: vscode.TextDocument): vscode.Range {
	const end = new vscode.Position(document.lineCount + 1, 0);
	return new vscode.Range(new vscode.Position(0, 0), end);
}

function _vscodeGJFFixImportsOnly(textEditor: vscode.TextEditor, edit: vscode.TextEditorEdit) {
	try {
		let _stdout = _execGJFJarSync(textEditor.document, true);
		edit.replace(rangeOfDocument(textEditor.document), _stdout);
	} catch (e) {
		vscode.window.showErrorMessage(`Run vscode-gjf with error: ${e}`);
	}
}

// this method is called when your extension is activated
// your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
	let _documentRangeFormattingEditProvider = vscode.languages.registerDocumentRangeFormattingEditProvider(
		gjfDocumentFilter,
		new GJFDocumentRangeFormattingEditProvider()
	);
	let _command = vscode.commands.registerTextEditorCommand('vscode-gjf.fix-imports-only', _vscodeGJFFixImportsOnly);
	context.subscriptions.push(_documentRangeFormattingEditProvider, _command);
}

// this method is called when your extension is deactivated
export function deactivate() { }

/**
 * Get a workspace configuration object.
 *
 * When a section-identifier is provided only that part of the configuration
 * is returned. Dots in the section-identifier are interpreted as child-access,
 * like `{ myExt: { setting: { doIt: true }}}` and `getConfiguration('myExt.setting').get('doIt') === true`.
 *
 * When a scope is provided configuration confined to that scope is returned. Scope can be a resource or a language identifier or both.
 *
 * @param section A dot-separated identifier.
 * @param scope A scope for which the configuration is asked for.
 * @return The full configuration or a subset.
 */
export function workspaceConfigurationOf(section?: string | undefined, scope?: vscode.ConfigurationScope | null): vscode.WorkspaceConfiguration {
	return vscode.workspace.getConfiguration(section, scope);
}
