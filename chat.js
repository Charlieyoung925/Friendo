import {endpoint,complete,system} from '../lib/ai.js';
export default {fetch:endpoint(async request=>{const data=await request.json();if(!Array.isArray(data.history))throw Error('Invalid history');return complete([{role:'system',content:system},{role:'user',content:JSON.stringify({history:data.history.slice(-50),instruction:data.instruction})}]);})};
