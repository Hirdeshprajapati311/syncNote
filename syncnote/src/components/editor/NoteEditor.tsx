import { EditorContent, useEditor } from "@tiptap/react";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";

interface NoteEditorProps {
  content?: string;
  onChange?: (content: string) => void;
  readOnly?: boolean;
}

export default function NoteEditor({
  content = "",
  onChange,
  readOnly = false,
}: NoteEditorProps) {

  const editor = useEditor({

    extensions: [
      StarterKit,
    ],
    content,
    editable: !readOnly,
    immediatelyRender: false,
    onCreate: ({ editor }) => {
      console.log("TIPTAP CREATED WITH:", editor.getHTML());
    },

    onUpdate: ({ editor: updateEditor }: { editor: Editor }) => {
      onChange?.(updateEditor.getHTML());

    }
  });

  if (!editor) {
    return null;
  }


  return (
    <div className="w-full max-w-4xl mx-auto">
      <EditorContent editor={editor} />
    </div>
  )
}