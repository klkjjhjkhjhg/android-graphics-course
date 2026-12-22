const stages=[
 ['读懂通信与线程边界','0112 0105 0207 0210'],
 ['跟一次下拉到绘制交接','1101 1302 1306 1201 0302 0402'],
 ['拆解绘制成本','0502 0509 0608 0615 0801'],
 ['跟踪 Vulkan 提交与同步','0805 0807 0619 1602 0620'],
 ['解释合成与实际刷新','0910 0903 1003 0710 1206 1702'],
 ['独立诊断与跨团队交接','1501 1403 1408 1405 1407 1409 1505 1507 1508']]
const routeIds=stages.flatMap(([,keys])=>keys.split(' ').map(x=>'m'+x.slice(0,2)+'-c'+x.slice(2)))
function studyURL(id,root){
 return root+'courses/'+modules[Number(id.slice(1,3))-1][0]+'/index.html?study=35#'+id
}
function resumeStudy(read){
 const id=read('study')
 if(!routeIds.includes(id))return routeIds[0]
 const i=routeIds.indexOf(id)
 return routeIds.slice(i).concat(routeIds.slice(0,i)).find(x=>read('complete.'+x)!=='1')||id
}
