import { useRef, useState } from 'react';
import { ActionSheet } from '../../../components/ui/ActionSheet';
import { Cell, CellGroup } from '../../../components/ui/Cell';
import { Icon } from '../../../components/ui/Icon';
import { InfoDialog } from '../../../components/ui/InfoDialog';
import { useToast } from '../../../components/ui/useToast';
import { AppPage } from './AppPage';
import { BusinessDataAira } from './BusinessData';
import './charge-hub.css';

export function ChargeHubPage({ preview, onBack, onOpenQuickCharge, onOpenOrders, onOpenAira }: {
  preview?: boolean;
  onBack: () => void;
  onOpenQuickCharge: () => void;
  onOpenOrders: () => void;
  onOpenAira: () => void;
}) {
  const { showToast } = useToast();
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [scanHelpOpen, setScanHelpOpen] = useState(false);
  const collectionRef = useRef<HTMLButtonElement>(null);
  const helpRef = useRef<HTMLButtonElement>(null);

  function showPending(label: string) {
    showToast({ message: `${label}暂未接入` });
  }

  return <AppPage title="报名收费" className="charge-hub-page" preview={preview} backIcon="left" backLabel="返回首页" onBack={onBack}
    scrollKey="charge-hub" footer={<BusinessDataAira onOpen={onOpenAira} />}>
    <div className="charge-hub">
      <section className="charge-hub-hero-card" aria-label="主要收费方式">
        <button type="button" className="charge-hero-tile" onClick={() => showPending('学员收费')}>
          <span className="charge-hero-tile-icon" aria-hidden="true"><Icon name="charge-hub-student" size="lg" /></span>
          <strong>学员收费</strong>
        </button>

        <button type="button" className="charge-hero-tile" onClick={onOpenQuickCharge}>
          <span className="charge-hero-tile-icon" aria-hidden="true"><Icon name="charge-hub-quick" size="lg" /></span>
          <strong>快速收费</strong>
        </button>

        <div className="charge-collection">
          <button ref={collectionRef} type="button" className="charge-hero-tile" aria-haspopup="dialog" onClick={() => setCollectionOpen(true)}>
            <span className="charge-hero-tile-icon" aria-hidden="true"><Icon name="charge-hub-collection" size="lg" /></span>
            <strong>仅收款</strong>
          </button>
          <button ref={helpRef} type="button" className="charge-help-button" aria-label="仅收款说明" aria-haspopup="dialog" onClick={() => setScanHelpOpen(true)}>
            <Icon name="question-circle" size="base" />
          </button>
        </div>
      </section>

      <section aria-label="收费记录">
        <CellGroup>
          <Cell label="订单管理" leading={<Icon name="charge-hub-orders" size="md" />} arrow onClick={onOpenOrders} />
        </CellGroup>
      </section>
    </div>

    <ActionSheet open={collectionOpen} onOpenChange={setCollectionOpen} title="仅收款" finalFocus={collectionRef}
      actions={[
        { label: '收款码', onSelect: () => showPending('收款码') },
        { label: '扫码收款', onSelect: () => showPending('扫码收款') },
      ]} />

    <InfoDialog open={scanHelpOpen} onOpenChange={setScanHelpOpen} finalFocus={helpRef} title="使用说明" className="charge-collection-help">
      <section>
        <h3>1、什么是“仅收款”：</h3>
        <p>“仅收款”是快速收款方式，并不是学员正式的报名收费。</p>
        <p>“正式收费”请使用校管家系统内的【报名收费】或【新学员报名】功能。</p>
      </section>
      <section>
        <h3>2、“仅收款”后：</h3>
        <ul>
          <li>可以在【收费管家-订单中心】对账，但该笔收款信息不会同步至校管家系统。</li>
          <li>需通过【报名收费】或【新学员报名】完成报名流程后，才能进行上课、点名等后续操作。</li>
        </ul>
      </section>
    </InfoDialog>
  </AppPage>;
}
