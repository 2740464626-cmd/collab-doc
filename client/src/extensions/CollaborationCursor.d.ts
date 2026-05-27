import { Extension } from '@tiptap/core';

interface CollaborationCursorOptions {
  provider: any;
  user: { name: string | null; color: string | null };
  render: (user: { name: string; color: string }) => HTMLElement;
  selectionRender: any;
  onUpdate: () => null;
}

export declare const CollaborationCursor: Extension<CollaborationCursorOptions, any>;
