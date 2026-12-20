const test=require('node:test');const assert=require('node:assert/strict');
const input={destination:'Goa',budget:25000,currency:'INR',days:1,travelers:2,startDate:'',interests:['Food']};
const request=(data)=>new Request('http://localhost/api/plan',{method:'POST',body:JSON.stringify(data)});
test('API validates requests and returns offline or mocked AI results',async()=>{
 const {POST}=await import('../app/api/plan/route.js');const oldFetch=global.fetch;const oldKey=process.env.OPENAI_API_KEY;const oldMaps=process.env.GOOGLE_PLACES_API_KEY;
 try{
 delete process.env.OPENAI_API_KEY;delete process.env.GOOGLE_PLACES_API_KEY;
 assert.equal((await POST(request({...input,days:0}))).status,400);
 const offline=await (await POST(request(input))).json();assert.equal(offline.source,'demo');assert.equal(offline.days.length,1);
 process.env.OPENAI_API_KEY='mock-test-key';process.env.GOOGLE_PLACES_API_KEY='mock-maps-key';
 const sample={destination:'Goa, India',summary:'Explore Goa.',days:[{day:1,title:'Explore',activities:[{time:'09:00',type:'Sightseeing',place:'Fontainhas',description:'Walk around.'},{time:'13:00',type:'Food',place:'Viva Panjim',description:'Try Goan food.'}]}],restaurants:[{name:'Viva Panjim',description:'Goan food.'}],places:[{name:'Fontainhas',type:'Sightseeing',description:'Historic neighborhood.'}]};
 global.fetch=async(url,options)=>{if(url.includes('places.googleapis.com'))return Response.json({places:[{displayName:{text:'Fontainhas'},formattedAddress:'Panjim, Goa',googleMapsUri:'https://www.google.com/maps/search/?api=1&query=Fontainhas'}]});assert.equal(options.headers.Authorization,'Bearer mock-test-key');const body=JSON.parse(options.body);assert.equal(body.response_format.type,'json_schema');return Response.json({choices:[{message:{content:JSON.stringify(sample)}}]});};
 const live=await (await POST(request(input))).json();assert.equal(live.source,'ai');assert.equal(live.grounded.length,2);assert.equal(live.budget.reduce((a,x)=>a+x.amount,0),25000);
 global.fetch=async()=>new Response('Unavailable',{status:503});const fallback=await (await POST(request(input))).json();assert.equal(fallback.source,'demo');assert.match(fallback.notice,/unavailable/);
 }finally{global.fetch=oldFetch;if(oldKey===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=oldKey;if(oldMaps===undefined)delete process.env.GOOGLE_PLACES_API_KEY;else process.env.GOOGLE_PLACES_API_KEY=oldMaps;}
});
