import { defineStore } from "pinia";
import axios from "axios";
import type { Document } from "../types";

const  API:string = 'http://localhost:3001/api'

export const useDocStore=defineStore('docs',{
    state:()=>({
        documents:[] as Document[],
        loading:false
    }),
    actions:{
        async fetchDocs(){
            this.loading=true
            try {
                const res=await axios.get(`${API}/docs`)
                this.documents=res.data
            } catch (error) {
                console.error('获取文档列表失败', error)
            } finally {
                this.loading=false
            }
        },
        async createDoc(){
            const res=await axios.post(`${API}/docs`)
            console.log('POST response:', res.data)
            await this.fetchDocs()
            return res.data.id || res.data._id
        },
        async deleteDoc(id:string){
            await axios.delete(`${API}/docs/${id}`)
            await this.fetchDocs()
        }
    }
})