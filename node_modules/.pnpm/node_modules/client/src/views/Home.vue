<script setup lang="ts">
import { onMounted } from 'vue';
import { useDocStore } from '../stores/useDocStore';
import { useRouter } from 'vue-router';

const docStore = useDocStore();
const router = useRouter();

const createAndNavigate = async () => {
  try {
    const id = await docStore.createDoc();
    if (id) {
      router.push(`/editor/${id}`);
    }
  } catch (error) {
    console.error('创建文档失败', error);
  }
};

onMounted(() => {
  docStore.fetchDocs();
});
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
    <div class="max-w-6xl mx-auto px-4 py-8">
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-gray-800 mb-2">协作文档</h1>
        <p class="text-gray-500">实时协作，像 Google Docs 一样</p>
      </div>

      <div class="flex justify-end mb-6">
        <button
          @click="createAndNavigate"
          class="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2 rounded-lg flex items-center gap-2 shadow transition"
        >
          <span>+</span> 新建文档
        </button>
      </div>

      <div class="bg-white rounded-xl shadow overflow-hidden">
        <div class="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 text-gray-500 text-sm font-medium border-b">
          <div class="col-span-7">标题</div>
          <div class="col-span-3">上次编辑</div>
          <div class="col-span-2"></div>
        </div>

        <div v-if="docStore.documents.length === 0" class="px-6 py-12 text-center text-gray-400">
          暂无文档，点击「新建文档」开始
        </div>

       <div style="display: flex;flex-direction: column;gap: 20px;">
         <div
          v-for="doc in docStore.documents"
          :key="doc.id"
          @click="router.push(`/editor/${doc.id}`)"
          class="grid grid-cols-12 gap-4 px-6 py-4 border-b hover:bg-gray-50 cursor-pointer transition"
          style="cursor: pointer;"
        >
          <div class="col-span-7 font-medium text-gray-800 truncate">
            {{ doc.title }}
          </div>
          <div class="col-span-3 text-sm text-gray-500">
            {{ new Date(doc.updated_at * 1000).toLocaleString() }}
          </div>
          <div class="col-span-2 flex justify-end">
            <button
              @click.stop="docStore.deleteDoc(doc.id)"
              class="text-red-400 hover:text-red-600 text-sm px-2 py-1 rounded"
            >
              删除
            </button>
          </div>
        </div>
       </div>
      </div>
    </div>
  </div>
</template>
