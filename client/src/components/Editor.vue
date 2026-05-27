<script setup lang="ts">
import { useEditor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import { CollaborationCursor } from '../extensions/CollaborationCursor.js';
import Placeholder from '@tiptap/extension-placeholder';
import { useYjsProvider } from '../hooks/useYjsProvider';
import { ref } from 'vue';


const props = defineProps<{
  docId: string;
}>();

const userId = localStorage.getItem('userId') || Math.random().toString(36).slice(2);
const userName = localStorage.getItem('userName') || `用户${userId.slice(0, 4)}`;
localStorage.setItem('userId', userId);
localStorage.setItem('userName', userName);

const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
const userColor = colors[Math.floor(Math.random() * colors.length)];

const { ydoc, provider, isConnected } = useYjsProvider(props.docId, {
  name: userName,
  color: userColor,
});
const onlineUsers = ref<Array<{ name: string; color: string }>>([]);
provider.awareness.on('change',()=>{
  const users:any[]=[]
  provider.awareness.getStates().forEach((state,clientId)=>{
    if(state.user&&clientId!==provider.awareness.clientID){
      users.push(state.user)
    }
  })
  onlineUsers.value=users
})

const editor = useEditor({
  extensions: [
    StarterKit.configure({}),
    Collaboration.configure({
      document: ydoc,
      field: 'content',
    }),
    CollaborationCursor.configure({
      provider: provider,
      user: {
        name: userName,
        color: userColor,
      },
    }),
    Placeholder.configure({
      placeholder: '开始协作写作...',
    }),
  ],
});

const commands = [
  { name: '加粗', icon: 'B', action: () => editor.value?.chain().focus().toggleBold().run(), active: () => editor.value?.isActive('bold') },
  { name: '斜体', icon: 'I', action: () => editor.value?.chain().focus().toggleItalic().run(), active: () => editor.value?.isActive('italic') },
  { name: '标题1', icon: 'H1', action: () => editor.value?.chain().focus().toggleHeading({ level: 1 }).run(), active: () => editor.value?.isActive('heading', { level: 1 }) },
  { name: '标题2', icon: 'H2', action: () => editor.value?.chain().focus().toggleHeading({ level: 2 }).run(), active: () => editor.value?.isActive('heading', { level: 2 }) },
  { name: '列表', icon: 'UL', action: () => editor.value?.chain().focus().toggleBulletList().run(), active: () => editor.value?.isActive('bulletList') },
  { name: '代码块', icon: '<>', action: () => editor.value?.chain().focus().toggleCodeBlock().run(), active: () => editor.value?.isActive('codeBlock') }
];
const shareLink=ref('')
const showShareDialog=ref(false)
const getShareLink=()=>{
  shareLink.value=`${window.location.origin}/editor/${props.docId}`
  showShareDialog.value=true
}
const copyLink=async()=>{
  await navigator.clipboard.writeText(shareLink.value)
  alert('链接已复制!')
}
</script>

<template>
  <div class="editor-container relative">
    <div class="toolbar border-b p-2 flex gap-1 flex-wrap">
      <button
        v-for="cmd in commands"
        :key="cmd.name"
        @click="cmd.action"
        :class="[
          'px-3 py-1 rounded transition',
          cmd.active() ? 'bg-gray-200 text-gray-900' : 'hover:bg-gray-100 text-gray-600'
        ]"
      >
        {{ cmd.icon }}
      </button>
      <button
  @click="getShareLink"
  class="ml-auto px-3 py-1 rounded bg-blue-500 text-white text-sm hover:bg-blue-600"
>
  分享
</button>
    </div>

    <div class="absolute top-2 right-2 flex items-center gap-2 text-sm bg-white px-2 py-1 rounded shadow">
      <div :class="['w-2 h-2 rounded-full', isConnected ? 'bg-green-500' : 'bg-red-500']"></div>
      <span>{{ isConnected ? '协同已连接' : '连接中...' }}</span>
    </div>

    <editor-content :editor="editor" class="prose max-w-none p-4 min-h-[500px]" />

    <!-- 在模板中添加 -->
<div v-if="!isConnected" class="fixed bottom-20 right-4 bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm shadow">
  ⚡ 离线模式 - 恢复网络后自动同步
</div>
    <!-- 在线用户面板 -->
<div class="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-3 min-w-[150px] z-10">
  <div class="text-sm font-medium text-gray-600 mb-2">
    在线 ({{ onlineUsers.length + 1 }})
  </div>
  <div class="space-y-1">
    <!-- 自己 -->
    <div class="flex items-center gap-2 text-sm">
      <div :style="{ backgroundColor: userColor }" class="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs">
        {{ userName.charAt(0) }}
      </div>
      <span>{{ userName }} (我)</span>
    </div>
    <!-- 其他人 -->
    <div v-for="user in onlineUsers" :key="user.name" class="flex items-center gap-2 text-sm">
      <div :style="{ backgroundColor: user.color }" class="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs">
        {{ user.name.charAt(0) }}
      </div>
      <span>{{ user.name }}</span>
    </div>
  </div>
</div>
<!-- 分享弹窗 -->
<div v-if="showShareDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center z-20" @click="showShareDialog = false">
  <div class="bg-white rounded-lg p-6 w-[400px]" @click.stop>
    <h3 class="text-lg font-semibold mb-4">分享文档</h3>
    <div class="flex gap-2">
      <input
        v-model="shareLink"
        readonly
        class="flex-1 border rounded px-3 py-2 text-sm bg-gray-50"
      />
      <button
        @click="copyLink"
        class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
      >
        复制
      </button>
    </div>
    <button
      @click="showShareDialog = false"
      class="mt-4 text-gray-500 hover:text-gray-700 text-sm"
    >
      关闭
    </button>
  </div>
</div>
  </div>
</template>

<style>
.ProseMirror {
  outline: none;
}
.ProseMirror p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  color: #adb5bd;
  float: left;
  pointer-events: none;
  height: 0;
}
.ProseMirror h1 { font-size: 2em; font-weight: bold; margin: 0.67em 0; }
.ProseMirror h2 { font-size: 1.5em; font-weight: bold; margin: 0.75em 0; }
.ProseMirror ul { padding-left: 1.5em; list-style: disc; }
.ProseMirror code { background: #f4f4f4; padding: 0.2em 0.4em; border-radius: 3px; }
.ProseMirror pre { background: #1e1e1e; color: #fff; padding: 1em; border-radius: 8px; }
</style>
