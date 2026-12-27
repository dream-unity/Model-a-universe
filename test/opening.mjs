// A fresh player uses the same general operations available in any world.
// This helper belongs to the browser scripts and is excluded from the build.
export async function enterOpening(step,select){
  for(const [i,[gap,next]] of [['x','y'],['y','z'],['z','x']].entries()){
    const start=i*3+1
    await step(start,'zero',gap)
    await step(start+1,'>',next,'0')
    await step(start+2,'and','@'+start,'@'+(start+1))
  }
  await step(10,'or','@3','@6')
  await step(11,'or','@10','@9')
  await select('[data-output=out]','@11')
}
