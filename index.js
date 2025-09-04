#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const AUTHOR = 't.me/Bengamin_Button t.me/XillenAdapter';

function usage(){
	console.log(AUTHOR);
	console.log('usage: node index.js targets.csv --template basic|invoice|security --out campaign.csv');
}

function loadTargets(csv){
	return fs.readFileSync(csv,'utf8').split(/\r?\n/).filter(Boolean).map(l=>{
		const [email,name] = l.split(',');
		return {email: email.trim(), name: (name||'').trim()};
	});
}

const templates = {
	basic: (t)=>({subject:`Важное уведомление`, body:`Здравствуйте, ${t.name||'коллега'}!\nПроверьте актуальность данных учетной записи.`}),
	invoice: (t)=>({subject:`Счет на оплату #${Math.floor(Math.random()*9000+1000)}`, body:`Здравствуйте, ${t.name||'коллега'}!\nСчет во вложении. Проверьте корректность суммы.`}),
	security: (t)=>({subject:`Безопасность: требуется подтверждение входа`, body:`Здравствуйте, ${t.name||'коллега'}!\nМы зафиксировали вход. Если это были не вы — смените пароль.`}),
};

function generate(targets, kind){
	const tmpl = templates[kind] || templates.basic;
	return targets.map(t=>{
		const c = tmpl(t);
		return { email: t.email, name: t.name, subject: c.subject, body: c.body, link: 'https://example.com/training' };
	});
}

function writeCSV(rows, out){
	const header = 'email,name,subject,body,link\n';
	const body = rows.map(r=>[r.email, r.name, JSON.stringify(r.subject), JSON.stringify(r.body), r.link].join(',')).join('\n');
	fs.writeFileSync(out, header+body, 'utf8');
}

function main(){
	console.log(AUTHOR);
	if(process.argv.length < 3){ usage(); process.exit(1); }
	const inCsv = process.argv[2];
	let kind = 'basic';
	let out = 'campaign.csv';
	for(let i=3;i<process.argv.length;i++){
		if(process.argv[i]==='--template' && process.argv[i+1]){ kind=process.argv[++i]; }
		else if(process.argv[i]==='--out' && process.argv[i+1]){ out=process.argv[++i]; }
	}
	const targets = loadTargets(inCsv);
	const rows = generate(targets, kind);
	writeCSV(rows, out);
	console.log(out);
}

if(require.main===module){ main(); }
