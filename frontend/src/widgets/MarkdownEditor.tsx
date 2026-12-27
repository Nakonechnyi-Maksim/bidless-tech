import { MdEditor, type ToolbarNames } from "md-editor-rt";
import "md-editor-rt/lib/style.css";
import type { ReactElement } from "react";
import styles from "./MarkdownEditor.module.css";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const TOOLBARS: ToolbarNames[] = [
  "bold",
  "italic",
  "title",
  "quote",
  "unorderedList",
  "orderedList",
  "code",
  "codeRow",
  "link",
  "image",
  "table",
  "mermaid",
  "preview",
  "pageFullscreen",
  "fullscreen",
];

export default function MarkdownEditor({
  value,
  onChange,
  placeholder = "Напишите что-нибудь…",
}: MarkdownEditorProps): ReactElement {
  const onUploadImg = async (
    files: Array<File>,
    callback: (urls: string[]) => void,
  ) => {
    const urls = await Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;

            reader.readAsDataURL(file);
          }),
      ),
    );

    callback(urls);
  };

  return (
    <div className={styles.root}>
      <MdEditor
        pageFullscreen={true}
        value={value}
        onChange={onChange}
        onUploadImg={onUploadImg}
        placeholder={placeholder}
        language="ru"
        theme="dark"
        toolbars={[...TOOLBARS, 0]}
        previewTheme="github"
        style={{ height: 300 }}
      />
    </div>
  );
}
