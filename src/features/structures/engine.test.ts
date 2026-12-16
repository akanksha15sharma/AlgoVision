import {describe,it,expect} from 'vitest';
import {structureIds,specs,createModel,execute,parseValues} from './engine';
import {layout} from './layout';
describe('Data Structures Lab',()=>{
for(const kind of structureIds)for(const spec of specs(kind))it(`${kind}: ${spec.id}`,()=>{const source=createModel(kind,[2,4,6],6),copy=structuredClone(source),frames=execute(source,spec.id,4,1),last=frames.at(-1)!;expect(source).toEqual(copy);expect(last.status).toBe('done');for(const f of frames){expect(f.line).toBeLessThan(spec.code.length);expect(new Set(f.model.items.map(x=>x.id)).size).toBe(f.model.items.length);expect(layout(f).nodes.every(n=>n.position.every(Number.isFinite))).toBe(true);}if(['insert','push','enqueue','pushFront','pushBack'].includes(spec.id))expect(last.model.items).toHaveLength(4);else if(['delete','pop','dequeue','popFront','popBack'].includes(spec.id))expect(last.model.items).toHaveLength(2);else expect(last.model.items).toHaveLength(3);});
it('wraps circular queue without changing FIFO ordering',()=>{let m=createModel('circularQueue',[1,2,3],3);m=execute(m,'dequeue').at(-1)!.model;m=execute(m,'enqueue',4).at(-1)!.model;expect(m.front).toBe(1);expect(m.items.map(x=>x.value)).toEqual([2,3,4]);expect(layout(execute(m,'peek').at(-1)!).nodes.map(n=>n.slot)).toEqual([1,2,0]);});
it('rejects overflow, underflow and malformed data',()=>{expect(execute(createModel('stack',[],3),'pop').at(-1)!.status).toBe('error');expect(execute(createModel('queue',[1],1),'enqueue',2).at(-1)!.status).toBe('error');expect(()=>parseValues('1,,2')).toThrow();expect(execute(createModel('array',[1]),'delete',0,-1).at(-1)!.status).toBe('error');});
});
it('keeps reserved array slots fixed when inserting or deleting values',()=>{
 const m=createModel('array',[10,20,30],8),before=layout({model:m,active:[],line:0,message:'',reads:0,writes:0,links:0,status:'done'});
 const inserted=execute(m,'insert',15,1).at(-1)!;const after=layout(inserted);
 expect(after.slots).toEqual(before.slots);
 expect(after.nodes.find(n=>n.id===m.items[0].id)!.position).toEqual(before.nodes[0].position);
 expect(layout(execute(inserted.model,'delete',0,1).at(-1)!).slots).toEqual(before.slots);
});
