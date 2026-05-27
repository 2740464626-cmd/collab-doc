import express from 'express';
import db from '../db.js';
import { randomUUID } from 'crypto';

const router: express.Router = express.Router();

// 获取所有文档
router.get('/', (req, res) => {
  const docs = db.prepare('SELECT id, title, created_at, updated_at FROM documents ORDER BY updated_at DESC').all();
  res.json(docs);
});

// 创建文档
router.post('/', (req, res) => {
  const id = randomUUID();
  const title = `未命名文档 ${new Date().toLocaleDateString()}`;
  db.prepare('INSERT INTO documents (id, title) VALUES (?, ?)').run(id, title);
  res.json({ id, title });
});

// 获取单个文档
router.get('/:id', (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!doc) return res.status(404).json({ error: '文档不存在' });
  res.json(doc);
});

// 删除文档
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM documents WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});
router.patch('/:id',(req,res)=>{
  try {
    const {title,content}=req.body
    const updates=[]
    const values=[]
    if(title!==undefined){
      updates.push('title=?')
      values.push(title)
    }
    if(content!==undefined){
      updates.push('content=?')
      values.push(content)
    }
    updates.push("updated_at = strftime('%s', 'now')");
    values.push(req.params.id);

    db.prepare(`UPDATE documents SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    res.json({ success: true });
  } catch (err: any) {
    console.error('PATCH error:', err.message);
    res.status(500).json({ error: err.message });
  }
})

export default router;