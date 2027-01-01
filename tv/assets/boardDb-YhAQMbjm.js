import{t as e}from"./sql-BaGcQtJE.js";var t=null;async function n(){return t||=(async()=>{let t=await e.load(`sqlite:manifest.db`);return await t.execute(`CREATE TABLE IF NOT EXISTS board_operator_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        note_date TEXT NOT NULL,
        body TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`),await t.execute(`CREATE INDEX IF NOT EXISTS board_notes_date_idx ON board_operator_notes(note_date,id)`),t})().catch(e=>{throw t=null,e}),t}async function r(e){return(await(await n()).select(`SELECT id, note_date AS noteDate, body, created_at AS createdAt
     FROM board_operator_notes WHERE note_date=$1 ORDER BY id DESC`,[e])).map(e=>({...e,id:Number(e.id)}))}async function i(e,t){let r=t.trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(e))throw Error(`Invalid note date.`);if(!r||r.length>1e3)throw Error(`Write a note of up to 1,000 characters.`);await(await n()).execute(`INSERT INTO board_operator_notes(note_date,body) VALUES ($1,$2)`,[e,r])}async function a(e){await(await n()).execute(`DELETE FROM board_operator_notes WHERE id=$1`,[e])}export{i as addBoardNote,r as listBoardNotes,a as removeBoardNote};