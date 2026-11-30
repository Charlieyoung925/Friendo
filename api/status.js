import {json} from '../lib/ai.js';
export default {fetch:()=>json({live:!!process.env.OPENAI_API_KEY})};
