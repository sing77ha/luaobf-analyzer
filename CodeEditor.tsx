"use client";

import dynamic from "next/dynamic";
import type { OnMount, BeforeMount } from "@monaco-editor/react";

const Monaco = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center font-mono text-xs text-ink-700">
      Loading editor…
    </div>
  )
});

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
}

const beforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme("luaobf-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "5C6879", fontStyle: "italic" },
      { token: "string", foreground: "4FD6BE" },
      { token: "keyword", foreground: "8B7FE8" },
      { token: "number", foreground: "E8A23D" },
      { token: "identifier", foreground: "E9ECF2" }
    ],
    colors: {
      "editor.background": "#0E1218",
      "editor.foreground": "#E9ECF2",
      "editor.lineHighlightBackground": "#161B2580",
      "editorLineNumber.foreground": "#4C5665",
      "editorLineNumber.activeForeground": "#7A8699",
      "editorCursor.foreground": "#4FD6BE",
      "editor.selectionBackground": "#4FD6BE33",
      "editorGutter.background": "#0E1218",
      "scrollbarSlider.background": "#2B344180",
      "scrollbarSlider.hoverBackground": "#2B3441"
    }
  });
};

const handleMount: OnMount = (editor) => {
  editor.updateOptions({
    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
    fontSize: 13,
    minimap: { enabled: false },
    padding: { top: 16, bottom: 16 },
    scrollBeyondLastLine: false,
    wordWrap: "on",
    renderLineHighlight: "line",
    smoothScrolling: true
  });
};

export function CodeEditor({ value, onChange, height = "100%" }: CodeEditorProps) {
  return (
    <div style={{ height }} className="overflow-hidden rounded-md border border-base-border">
      <Monaco
        height="100%"
        defaultLanguage="lua"
        theme="luaobf-dark"
        value={value}
        beforeMount={beforeMount}
        onMount={handleMount}
        onChange={(v: string | undefined) => onChange(v ?? "")}
        options={{
          automaticLayout: true
        }}
      />
    </div>
  );
}
