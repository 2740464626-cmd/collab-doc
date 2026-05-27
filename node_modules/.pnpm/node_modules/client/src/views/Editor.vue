<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import Editor from '../components/Editor.vue';

const route = useRoute();
const router = useRouter();
const docId = route.params.id as string;
const title = ref('');
let titleTimeout: ReturnType<typeof setTimeout>;

const loadDoc = async () => {
  const res = await axios.get(`http://localhost:3001/api/docs/${docId}`);
  title.value = res.data.title;
};

const saveTitle = async () => {
  clearTimeout(titleTimeout);
  titleTimeout = setTimeout(async () => {
    await axios.patch(`http://localhost:3001/api/docs/${docId}`, { title: title.value });
  }, 500);
};

const goBack = () => {
  router.push('/');
};

onMounted(loadDoc);
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-50">
    <div class="bg-white border-b px-4 py-2">
      <div class="max-w-4xl mx-auto flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button @click="goBack" class="text-gray-500 hover:text-gray-700 text-xl">
            ←
          </button>
          <input
            v-model="title"
            @input="saveTitle"
            class="text-xl font-semibold outline-none px-2 py-1 rounded hover:bg-gray-50 focus:bg-white"
            placeholder="无标题文档"
          />
        </div>
      </div>
    </div>
    
    <div class="flex-1 overflow-auto">
      <div class="max-w-4xl mx-auto mt-6 bg-white rounded-lg shadow">
        <Editor :docId="docId" />
      </div>
    </div>
  </div>
</template>