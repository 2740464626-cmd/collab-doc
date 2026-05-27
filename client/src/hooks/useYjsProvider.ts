import { ref, onUnmounted } from 'vue';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { IndexeddbPersistence } from 'y-indexeddb';
export function useYjsProvider(docId: string, userInfo?: { name: string; color: string }) {
  const ydoc = new Y.Doc();
  const indexeddbProvider=new IndexeddbPersistence(`doc-${docId}`,ydoc)
  const provider = new WebsocketProvider(
    'ws://localhost:3001',
    `doc-${docId}`,
    ydoc,
    { connect: true }
  );
  
  // 设置用户信息到awareness
  if (userInfo) {
    provider.awareness.setLocalStateField('user', userInfo);
  }
  
  const isConnected = ref(provider.wsconnected);
  
  provider.on('status', (event: { status: string }) => {
    isConnected.value = event.status === 'connected';
  });
  
  // 导出awareness供cursor扩展使用
  const awareness = provider.awareness;
  
  onUnmounted(() => {
    indexeddbProvider.destroy()
    provider.destroy();
    ydoc.destroy();
  });
  
  return { ydoc, provider, isConnected, awareness };
}