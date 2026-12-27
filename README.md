# vscode-gjf

## Google Java Format for VS Code

## Extension Settings

Include if your extension adds any VS Code settings through the `contributes.configuration` extension point.

For example:

This extension contributes the following settings:

- `vscode-gjf.execJarPath`: Path of [google-java-format-\<version>-all-deps.jar](https://github.com/google/google-java-format/releases) file for unix like system

```json
"vscode-gjf.execJarPath": "/path/to/google-java-format-1.7-all-deps.jar"
```

- `vscode-gjf.win32ExecJarPath`: Path of [google-java-format-\<version>-all-deps.jar](https://github.com/google/google-java-format/releases) file for Windows system

```json
"vscode-gjf.win32ExecJarPath": "C:\\path\\to\\google-java-format-1.7-all-deps.jar"
```

Both JAR settings accept paths relative to the workspace folder containing
the Java file, with or without a leading `${workspaceFolder}/`. On Windows,
`vscode-gjf.win32JavaPath` accepts the same syntax for the Java executable
and defaults to `java` on PATH. For example, in a `.code-workspace` file:

```json
{
  "settings": {
    "vscode-gjf.win32ExecJarPath": "${workspaceFolder}/lib/google-java-format-1.15.0-all-deps.jar",
    "vscode-gjf.win32JavaPath": "jdk/bin/java.exe"
  }
}
```

For files outside a workspace folder, use absolute paths or keep the default
Java executable.

- `vscode-gjf.useAOSPStyle`: Use AOSP style instead of Google Style

```json
"vscode-gjf.useAOSPStyle": true
```
