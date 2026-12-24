import { MdEditor } from "md-editor-rt";
import "md-editor-rt/lib/style.css";
import type { ReactElement } from "react";
import styles from "./MarkdownEditor.module.css";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = "Напишите что-нибудь…",
}: MarkdownEditorProps): ReactElement {
  return (
    <div className={styles.root}>
      <MdEditor
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        language="en"
        theme="dark"
        previewTheme="github"
        style={{ height: 300 }}
      />
    </div>
  );
}
