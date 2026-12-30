import {at} from '../js/model.js'
import {begin,prepare} from '../js/training.js'
import {move,expected,unused} from '../js/boards.js'
export function exercise(s){
 const a=at(s),b=a.training?.board
 if(s.completed.includes(a.id))return
 prepare(s,a)
 if(s.round.encounter)s.round.preference='ASL'
 begin(s,a)
 if(!b)return
 s.screen='activity'
 const w=s.boards[a.id]
 for(const i of w.order){
  if(unused(b,w,i))continue
  if(b.matches){move(s,a,'portal',i,i);move(s,a,'action',i,i)}
  else move(s,a,'place',i,b.cards?i%3:expected(b,w,null,i))
 }
 move(s,a,'check')
 if(b.matches)move(s,a,'skip')
 move(s,a,'confirm')
}
