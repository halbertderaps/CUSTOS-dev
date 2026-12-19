import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
const bank=JSON.parse(readFileSync('public/data/questions.v1.json','utf8'))
test('banco, navegación, objetivo, modo estudio y persistencia',async({page})=>{
 await page.goto('/');await expect(page.getByText('2336',{exact:true})).toBeVisible()
 await expect(page.locator('.brand img')).toBeVisible()
 await page.getByRole('button',{name:'Editar objetivo'}).click();await page.getByLabel('Preguntas al día').fill('15');await page.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByText('de 15',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Entrenar',exact:true}).click();await page.getByLabel('Número de preguntas').fill('1');await page.getByRole('button',{name:'Comenzar test'}).click()
 await expect(page.getByText('Pregunta 1 / 1')).toBeVisible()
 const stem=await page.locator('.question').innerText();const q=bank.questions.find((q:any)=>q.stem===stem)
 await page.locator('.option').nth((q.correct+1)%q.options.length).click();await expect(page.getByText('Respuesta incorrecta',{exact:true})).toBeVisible()
 await page.reload();await expect(page.getByText('Respuesta incorrecta',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Finalizar',exact:true}).click();await expect(page.getByText('Sin penalización por errores',{exact:false})).toBeVisible()
 await page.getByRole('button',{name:'CUSTOS, inicio'}).click();await expect(page.getByText('de 15',{exact:true})).toBeVisible()
})
test('examen sin corrección inmediata, vista móvil y offline',async({page,context})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await expect(page.getByText('2336',{exact:true})).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
 await page.getByRole('button',{name:'Entrenar',exact:true}).click();await page.getByRole('button',{name:'Modo examen',exact:false}).click();await page.getByLabel('Número de preguntas').fill('2');await page.getByRole('button',{name:'Comenzar test'}).click()
 await page.locator('.option').first().click();await expect(page.locator('.feedback')).toHaveCount(0);await page.getByRole('button',{name:'Siguiente'}).click();await expect(page.getByText('Pregunta 2 / 2')).toBeVisible()
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true)
 await context.setOffline(true);await page.reload();await expect(page.getByText('Pregunta 2 / 2')).toBeVisible();await page.getByRole('button',{name:'CUSTOS, inicio'}).click();await expect(page.getByText('2336',{exact:true})).toBeVisible()
})
