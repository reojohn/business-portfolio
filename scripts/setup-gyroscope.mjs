import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const read = f => fs.readFileSync(f, 'utf8');
const write = (f, data) => { fs.mkdirSync(path.dirname(f), {recursive:true}); fs.writeFileSync(f, data); };
const json = f => JSON.parse(read(f));
const writeJson = (f,v) => write(f, JSON.stringify(v,null,2)+'\n');
const run = (cmd, args) => {
  const r = spawnSync(process.platform === 'win32' ? cmd+'.cmd' : cmd, args, {cwd:root, stdio:'inherit', shell:process.platform === 'win32'});
  if (r.error || r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} failed. See its output above.`);
};
const appendIgnore = () => {
  const f='.gitignore', before=fs.existsSync(f)?read(f):'';
  const entries=['.env','.env.*','!.env.example','node_modules/','dist/','.vite/'];
  const add=entries.filter(x=>!before.split(/\r?\n/).includes(x));
  if(add.length) write(f,before.trimEnd()+'\n\n# Local secrets and generated files\n'+add.join('\n')+'\n');
};
const state = new Map();
let srcBefore = null;
const backup = f => { if (!state.has(f)) state.set(f,fs.existsSync(f)?fs.readFileSync(f):null); };
const restore = () => { for (const [f,data] of state) { if(data===null) fs.rmSync(f,{force:true}); else write(f,data); } };
const getFiles = dir => fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?getFiles(path.join(dir,e.name)): [path.join(dir,e.name)]):[];

try {
  if(!fs.existsSync('package.json') || !fs.existsSync('src/App.tsx') || !fs.existsSync('src/main.tsx')) throw new Error('Extract into the portfolio root, beside package.json.');
  appendIgnore();
  const env=fs.existsSync('.env.local')?read('.env.local'):'';
  const keyLine=env.match(/^\s*(?:export\s+)?REACTBITS_LICENSE_KEY\s*=\s*(.*)$/m)?.[1]?.trim().replace(/^['"]|['"]$/g,'');
  if(!(process.env.REACTBITS_LICENSE_KEY || (keyLine && !/your[- ](?:license|actual)|paste[- ]|replace[- ]/i.test(keyLine)))) throw new Error('Set REACTBITS_LICENSE_KEY in .env.local first. Do not paste the key into chat.');
  const tracked=spawnSync('git',['ls-files','--','.env.local'],{encoding:'utf8'});
  if(tracked.stdout?.trim()) throw new Error('.env.local is already tracked by Git. Remove it from tracking and rotate any exposed key before proceeding.');
  const appBefore=read('src/App.tsx');
  const mainBefore=read('src/main.tsx');
  if(!/export default function App\(\)/.test(appBefore)) throw new Error('App.tsx differs from the known portfolio version. Manual integration required.');
  const configs=['vite.config.ts','vite.config.js','vite.config.mts','vite.config.mjs','vite.config.cts','vite.config.cjs'].filter(f=>fs.existsSync(f));
  const marker='// RA portfolio: isolated React Bits utilities';
  if(configs.some(f=>f!=='vite.config.ts'||!read(f).includes(marker))) throw new Error('Existing Vite configuration detected. Merge the Tailwind plugin and @ alias manually rather than overwrite it.');
  const config=fs.existsSync('components.json')?json('components.json'):{
    '$schema':'https://ui.shadcn.com/schema.json',style:'new-york',rsc:false,tsx:true,
    tailwind:{config:'',css:'src/reactbits-utilities.css',baseColor:'neutral',cssVariables:true,prefix:''},
    aliases:{components:'@/components',utils:'@/lib/utils',ui:'@/components/reactbits',lib:'@/lib',hooks:'@/hooks'},iconLibrary:'lucide'
  };
  if(config.tailwind?.css !== 'src/reactbits-utilities.css') throw new Error('Existing shadcn/Tailwind configuration detected. Merge the registries manually to preserve it.');
  config.registries={...config.registries,
    '@reactbits-starter':{url:'https://pro.reactbits.dev/api/r/starter/{name}.json',headers:{Authorization:'Bearer ${REACTBITS_LICENSE_KEY}'}},
    '@reactbits-pro':{url:'https://pro.reactbits.dev/api/r/pro/{name}.json',headers:{Authorization:'Bearer ${REACTBITS_LICENSE_KEY}'}}
  };
  srcBefore = new Set(getFiles('src'));
  for(const f of [...srcBefore,'components.json','package.json','package-lock.json','vite.config.ts','tsconfig.json','src/components/PortfolioCursor.tsx','src/reactbits-utilities.css','src/lib/utils.ts']) backup(f);
  writeJson('components.json',config);
  const ts=json('tsconfig.json'); ts.compilerOptions??={}; ts.compilerOptions.baseUrl??='.'; ts.compilerOptions.paths={...ts.compilerOptions.paths,'@/*':['./src/*']}; writeJson('tsconfig.json',ts);
  write('src/reactbits-utilities.css',`/* Tailwind utilities for the licensed cursor; deliberately no preflight/reset. */\n@layer theme, utilities;\n@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities) source(none);\n@source "./components/reactbits";\n@source "./components/PortfolioCursor.tsx";\n`);
  write('vite.config.ts',`${marker}\nimport { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport tailwindcss from '@tailwindcss/vite';\nimport { fileURLToPath } from 'node:url';\nexport default defineConfig({plugins:[react(),tailwindcss()],resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}}});\n`);
  if(!fs.existsSync('src/lib/utils.ts')) write('src/lib/utils.ts',`import { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\nexport function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }\n`);
  console.log('\nInstalling Tailwind utilities and shadcn helper dependencies...');
  run('npm',['install','-D','tailwindcss@^4','@tailwindcss/vite@^4','@types/node@^22']);
  run('npm',['install','clsx','tailwind-merge']);
  console.log('\nInstalling the official licensed Gyroscope Cursor...');
  run('npx',['--yes','shadcn@latest','add','@reactbits-starter/gyroscope-cursor-tw']);
  const matches=getFiles('src').filter(f=>/gyroscope[-_]?cursor(?:[-_]tw)?\.(tsx|jsx|ts|js)$/i.test(path.basename(f)));
  if(matches.length!==1) throw new Error('Could not uniquely identify the installed Gyroscope Cursor source. Inspect the CLI output for its location.');
  const component=matches[0];
  const source=read(component);
  const tsApi=await import('typescript');
  const t=tsApi.default??tsApi;
  const sf=t.createSourceFile(component,source,t.ScriptTarget.Latest,true);
  const isExport=n=>n.modifiers?.some(m=>m.kind===t.SyntaxKind.ExportKeyword);
  const hasDefault=sf.statements.some(n=>t.isExportAssignment(n)&&!n.isExportEquals||isExport(n)&&n.modifiers.some(m=>m.kind===t.SyntaxKind.DefaultKeyword)||t.isExportDeclaration(n)&&n.exportClause&&t.isNamedExports(n.exportClause)&&n.exportClause.elements.some(e=>e.name.text==='default'));
  const hasNamed=sf.statements.some(n=>isExport(n)&&(n.name?.text==='GyroscopeCursor'||t.isVariableStatement(n)&&n.declarationList.declarations.some(d=>d.name.getText(sf)==='GyroscopeCursor'))||t.isExportDeclaration(n)&&n.exportClause&&t.isNamedExports(n.exportClause)&&n.exportClause.elements.some(e=>e.name.text==='GyroscopeCursor'));
  if(!hasDefault&&!hasNamed) throw new Error('Installed component export differs from the documented integration. No automatic activation was performed.');
  const correctedSpec='./'+path.relative('src/components',component).replaceAll('\\','/').replace(/\.(tsx|jsx|ts|js)$/,'');
  const template=read('scripts/PortfolioCursor.tsx.template');
  write('src/components/PortfolioCursor.tsx',template.replace('__CURSOR_IMPORT__',hasDefault?`import GyroscopeCursor from '${correctedSpec}';`:`import { GyroscopeCursor } from '${correctedSpec}';`));
  // Ensure utilities generated even if the registry chooses a different target path.
  const css=read('src/reactbits-utilities.css');
  if(/@import\s+["']tailwindcss(?:["']|\/preflight\.css)/.test(css) || /@tailwind\s+base/.test(css)) throw new Error('Registry added a global Tailwind reset. Review the CSS before activating the cursor.');
  const rel='./'+path.relative('src',path.dirname(component)).replaceAll('\\','/');
  if(!css.includes(`@source "${rel}";`)) write('src/reactbits-utilities.css',css+`\n@source "${rel}";\n`);
  if(!appBefore.includes("import PortfolioCursor from './components/PortfolioCursor'")) {
    const updated=appBefore.replace(/(export default function App\(\)\s*\{\s*return\s*)<>/, '$1<PortfolioCursor>').replace(/<\/>;\s*\}\s*$/, '</PortfolioCursor>;\n}\n');
    if(updated===appBefore||!updated.includes('</PortfolioCursor>')) throw new Error('Could not safely wrap the existing App.');
    write('src/App.tsx',"import PortfolioCursor from './components/PortfolioCursor';\n"+updated);
  }
  if(!mainBefore.includes("import './reactbits-utilities.css';")) write('src/main.tsx',"import './reactbits-utilities.css';\n"+mainBefore);
  run('npm',['run','typecheck']);
  run('npm',['run','build']);
  console.log('\nSUCCESS: official cursor installed and production build passed. Run Start System.bat and test.');
  console.log('Do not publish the licensed component source to a public repository. Keep .env.local private.');
} catch(e) {
  if(srcBefore) for(const f of getFiles('src')) if(!srcBefore.has(f)) fs.rmSync(f,{force:true});
  restore();
  console.error('\nSetup stopped: '+e.message);
  console.error('Previous src files and package/config manifests restored where setup modified them. node_modules may still contain installed packages; run npm install to reconcile if needed. Review git status before pushing.');
  process.exitCode=1;
}
