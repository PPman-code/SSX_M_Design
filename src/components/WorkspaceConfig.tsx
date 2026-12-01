import { useEffect, useState } from 'react';
import { readLoginSession } from '../pages/teacher-app/v1/login-session';
import { TeacherLoginDemoConfig } from './TeacherLoginDemoConfig';
import { Toggle } from './ui/Toggle';
import { archivedBusinessPages, businessPages } from '../page-registry';

type TeacherAppContext = 'login' | 'workbench' | 'other';

interface Props {
  pageId?: string;
  pageName?: string;
  classMultiple?: boolean;
  showRemainingSeats?: boolean;
  prefillSpecs?: boolean;
  showWorkbenchReport?: boolean;
  workbenchVersion?: 'v1' | 'v2';
  onShowWorkbenchReportChange?: (enabled: boolean) => void;
  onWorkbenchVersionChange?: (version: 'v1' | 'v2') => void;
  onClassMultipleChange?: (enabled: boolean) => void;
  onShowRemainingSeatsChange?: (enabled: boolean) => void;
  onPrefillSpecsChange?: (enabled: boolean) => void;
  paymentEnabled: boolean;
  onPaymentChange: (enabled: boolean) => void;
  onVersionChange: (route: string) => void;
}

export function WorkspaceConfig({ pageId, pageName, paymentEnabled, onPaymentChange, onVersionChange, classMultiple = false, showRemainingSeats = true, prefillSpecs = false, showWorkbenchReport = true, workbenchVersion = 'v2', onShowWorkbenchReportChange, onWorkbenchVersionChange, onClassMultipleChange, onShowRemainingSeatsChange, onPrefillSpecsChange }: Props) {
  const [teacherAppContext, setTeacherAppContext] = useState<TeacherAppContext>(() => (readLoginSession().schoolId ? 'workbench' : 'login'));
  const [teacherAppTitle, setTeacherAppTitle] = useState<string>(() => (readLoginSession().schoolId ? '首页' : '登录'));
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.data?.type !== 'ssx-teacher-app-context') return;
      const context = event.data.context;
      if (context === 'login' || context === 'workbench' || context === 'other') {
        setTeacherAppContext(context);
      }
      if (typeof event.data.title === 'string' && event.data.title) {
        setTeacherAppTitle(event.data.title);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
  const current = [...businessPages, ...archivedBusinessPages].find((page) => page.id === pageId);
  const versions = [...archivedBusinessPages, ...businessPages].filter((page) => page.name === current?.name);
  const subPageLabel = pageName && current && !pageName.startsWith(current.name) ? pageName : null;
  const activeDisplayName = pageId === 'teacher-app' ? teacherAppTitle : subPageLabel;
  const isTeacherHome = pageId === 'teacher-app' && teacherAppContext === 'workbench';
  return <section className="workspace-config" aria-label="页面配置">
    <div className="config-heading"><h2>页面配置</h2><div className="config-page-version">{versions.length === 0 && <span>{pageName || '组件预览'}</span>}{isTeacherHome ? (
      <select aria-label="页面版本" value={workbenchVersion} onChange={(event) => onWorkbenchVersionChange?.(event.target.value as 'v1' | 'v2')}>
        <option value="v1">首页 v1</option>
        <option value="v2">首页 v2</option>
      </select>
    ) : versions.length > 0 && (
      <select aria-label="页面版本" value={current?.route} onChange={(event) => onVersionChange(event.target.value)}>
        {versions.map((page) => <option key={page.id} value={page.route}>{`${activeDisplayName || page.name} ${page.version}`}</option>)}
      </select>
    )}</div></div>
    {pageId === 'teacher-app' && teacherAppContext === 'workbench' && (
      <div className="config-toggles">
        <div className="config-toggle-row"><span>显示经营数据专区</span><Toggle label="显示经营数据专区" checked={showWorkbenchReport} onChange={onShowWorkbenchReportChange} /></div>
      </div>
    )}
    {pageId === 'teacher-app' && teacherAppContext === 'login' && <TeacherLoginDemoConfig />}
    {pageId === 'parent-course-detail' && <div className="config-toggles">
      <div className="config-toggle-row"><span>班级多选</span><Toggle label="班级多选" checked={classMultiple} onChange={onClassMultipleChange} /></div>
      <div className="config-toggle-row"><span>剩余席位</span><Toggle label="剩余席位" checked={showRemainingSeats} onChange={onShowRemainingSeatsChange} /></div>
      <div className="config-toggle-row"><span>预填全部规格</span><Toggle label="预填全部规格" checked={prefillSpecs} onChange={onPrefillSpecsChange} /></div>
    </div>}
    {pageId === 'my'  && <details className="config-group" open><summary>页面状态 <span>设计模拟</span></summary><label className="config-field">收费管家状态<select value={paymentEnabled ? 'enabled' : 'unavailable'} onChange={(event) => onPaymentChange(event.target.value === 'enabled')}><option value="unavailable">未开通</option><option value="enabled">已开通</option></select></label></details>}
  </section>;
}
