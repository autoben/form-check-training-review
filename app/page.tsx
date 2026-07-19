"use client";

import { useEffect, useRef, useState } from "react";

type Tone = "good" | "adjust" | "limited" | "risk";

type Evidence = {
  src: string;
  alt: string;
  caption: string;
};

type ExerciseCardProps = {
  index: string;
  title: string;
  meta: string;
  tone: Tone;
  status: string;
  good: string;
  adjust: string;
  cue: string;
  evidence: Evidence[];
  note?: string;
};

const toneLabel: Record<Tone, string> = {
  good: "动作稳定",
  adjust: "优先修正",
  limited: "角度受限",
  risk: "本次最高风险",
};

const assetPrefix = process.env.NEXT_PUBLIC_ASSET_PREFIX ?? "";
const assetUrl = (path: string) => `${assetPrefix}${path}`;

function ExerciseCard({
  index,
  title,
  meta,
  tone,
  status,
  good,
  adjust,
  cue,
  evidence,
  note,
}: ExerciseCardProps) {
  const [activeImage, setActiveImage] = useState<Evidence | null>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activeImage) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveImage(null);
      if (event.key === "Tab") {
        event.preventDefault();
        closeButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      window.requestAnimationFrame(() => triggerButtonRef.current?.focus());
    };
  }, [activeImage]);

  return (
    <article className="exercise-card">
      <div className="exercise-copy">
        <div className="exercise-heading">
          <span className="exercise-index">{index}</span>
          <div>
            <p className="eyebrow">{meta}</p>
            <h3>{title}</h3>
          </div>
        </div>

        <div className={`status-pill ${tone}`}>
          <span aria-hidden="true" />
          {toneLabel[tone]} · {status}
        </div>

        <div className="finding-list">
          <p>
            <b>做得好</b>
            {good}
          </p>
          <p>
            <b>{tone === "good" ? "继续注意" : "需要改"}</b>
            {adjust}
          </p>
        </div>

        <div className="next-cue">
          <span>下次只记一句</span>
          <strong>“{cue}”</strong>
        </div>

        {note ? <p className="evidence-note">{note}</p> : null}
      </div>

      <div className={`evidence-grid ${evidence.length > 1 ? "multi" : ""}`}>
        {evidence.map((item) => (
          <figure key={item.src}>
            <button
              className="evidence-button"
              type="button"
              onClick={(event) => {
                triggerButtonRef.current = event.currentTarget;
                setActiveImage(item);
              }}
              aria-label={`放大查看：${item.alt}`}
            >
              <img src={assetUrl(item.src)} alt={item.alt} loading="lazy" />
              <span className="zoom-label">点按放大</span>
            </button>
            <figcaption>{item.caption}</figcaption>
          </figure>
        ))}
      </div>

      {activeImage ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeImage.alt}
          onClick={(event) => {
            if (event.currentTarget === event.target) setActiveImage(null);
          }}
        >
          <button
            ref={closeButtonRef}
            className="lightbox-close"
            type="button"
            onClick={() => setActiveImage(null)}
            aria-label="关闭大图"
          >
            ×
          </button>
          <div className="lightbox-inner">
            <div className="lightbox-image-scroll">
              <img src={assetUrl(activeImage.src)} alt={activeImage.alt} />
            </div>
            <p>{activeImage.caption}</p>
            <span className="lightbox-help">双指缩放或左右拖动查看标注</span>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function DayHeader({
  date,
  label,
  title,
  grade,
  summary,
  priority,
  stats,
}: {
  date: string;
  label: string;
  title: string;
  grade: string;
  summary: string;
  priority: string;
  stats: string[];
}) {
  return (
    <header className="day-header">
      <div className="day-title-row">
        <div>
          <p className="section-kicker">{label}</p>
          <p className="date-display">{date}</p>
          <h2>{title}</h2>
        </div>
        <div className="grade-card">
          <span>整体水平</span>
          <strong>{grade}</strong>
        </div>
      </div>

      <div className="verdict-bar">
        <p>
          <span>结论</span>
          {summary}
        </p>
        <p>
          <span>最高优先级</span>
          {priority}
        </p>
      </div>

      <div className="stat-row">
        {stats.map((stat) => (
          <span key={stat}>{stat}</span>
        ))}
      </div>
    </header>
  );
}

export default function Home() {
  return (
    <main>
      <nav className="top-nav" aria-label="页面导航">
        <a className="brand" href="#top" aria-label="回到顶部">
          <span>FC</span>
          FORM CHECK
        </a>
        <div className="nav-links">
          <a href="#day-0716">07.16</a>
          <a href="#day-0715">07.15</a>
          <a href="#day-0714">07.14</a>
          <a href="#summary">下次训练</a>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="hero-kicker">TRAINING REVIEW · 2026.07.14—07.16</p>
          <h1>
            <span>动作质量，</span>
            <span>决定下一次进步。</span>
          </h1>
          <p className="hero-intro">
            三天训练动作复盘。只保留视频证据、关键问题和下一次可执行的修正。
          </p>
          <div className="hero-actions">
            <a className="primary-action" href="#day-0716">
              查看今天
            </a>
            <a className="secondary-action" href="#day-0715">
              回看背部训练
            </a>
          </div>
        </div>

        <div className="hero-visual" aria-label="绳索水平转体训练画面">
          <img src={assetUrl("/hero-0716.jpg")} alt="2026年7月16日绳索水平转体训练画面" />
          <div className="hero-date" aria-hidden="true">
            07.16
          </div>
          <div className="hero-tag">
            <span>今日结论</span>
            <strong>合格</strong>
          </div>
        </div>
      </section>

      <section className="day-section" id="day-0716">
        <DayHeader
          date="07.16"
          label="DAY 03 · 动作控制 + 单腿与核心"
          title="基础控制合格，俄罗斯转体需要回退"
          grade="合格"
          summary="未见明显急性伤风险。行进弓步与髋后移路径稳定，但核心旋转动作的质量低于其他动作。"
          priority="优先回退或替换俄罗斯转体，再修正髋铰链的抬头与腰背偏伸展。"
          stats={["10段视频 · 7个动作", "肩外旋2组", "髋铰链2段", "药球6kg", "可见最高风险：中等"]}
        />

        <div className="audit-note">
          <span>本日判断边界</span>
          <div>
            <p>
              肩外旋第2组加片后的准确重量、绳索转体第2组重量，以及俄罗斯转体“12次”是左右合计还是每侧，录音均不足以确认，因此不写成确定数据。
            </p>
            <p>
              视频可以判断动作路径与疲劳变化，但无法判断疼痛、真实RPE、脚掌三点压力和恢复状态；药球卷腹时腰背是否离垫也被角度遮挡。
            </p>
          </div>
        </div>

        <div className="exercise-stack">
          <ExerciseCard
            index="01"
            title="绳索肩外旋"
            meta="肩袖 · 2组（右侧可见）"
            tone="adjust"
            status="躯干稳定，刺激定位可更准"
            good="双脚、骨盆和躯干稳定，没有明显耸肩或挺腰借力；手腕基本中立，回程可控。"
            adjust="外旋末端肘部离开肋骨，上臂随前臂向外移动，动作混入肩外展，主要降低肩袖刺激的准确性。"
            cue="腋下夹毛巾，只转前臂，不把肘送出去"
            evidence={[
              {
                src: "/evidence/0716/01-shoulder-external.png",
                alt: "绳索肩外旋躯干稳定与肘部外漂对比标注",
                caption: "左：躯干稳定。右：外旋末端肘部离开肋骨。",
              },
            ]}
            note="当前可见风险低。夹不住毛巾时先减重，不需要用更大幅度证明动作完成。"
          />

          <ExerciseCard
            index="02"
            title="绳索水平转体"
            meta="动态旋转推 · 2组双侧"
            tone="adjust"
            status="路径可控，末端侧倒"
            good="站距稳定，膝盖保持微屈；双手与手腕控制良好，回程没有被配重突然拉走，未见明显膝内扣。"
            adjust="末端通过胸廓侧倒和横向重心转移增加幅度；髋已有部分随动，但部分重复的后脚跟转不足，第2组更明显。"
            cue="胸骨留在腰带上方，髋、膝和后脚跟一起转"
            evidence={[
              {
                src: "/evidence/0716/02-cable-rotation.png",
                alt: "绳索水平转体中段稳定与末端侧倒对比标注",
                caption: "中段路径稳定；末端需要减少侧倒并让髋和后脚参与。",
              },
            ]}
            note="暂不加重量。若原目标是Pallof抗旋转，当前动作不符合目标；从画面看它更像动态旋转推。"
          />

          <ExerciseCard
            index="03"
            title="徒手髋铰链"
            meta="动作练习 · 2段"
            tone="adjust"
            status="髋后移正确，颈腰偏伸展"
            good="髋部确实向后移动，膝盖微屈、胫骨接近竖直；节奏稳定，后段没有明显缩短幅度或顶端过度后仰。"
            adjust="最低点持续抬头，伴随骨盆前倾与腰背偏伸展。这更像固定动作习惯，而不是疲劳后才出现。"
            cue="呼气收肋，目光前下方，腰带扣轻微向上"
            evidence={[
              {
                src: "/evidence/0716/03-hip-hinge.png",
                alt: "徒手髋铰链髋后移正确与颈腰偏伸展标注",
                caption: "髋后移与胫骨角度良好；后脑、胸椎和骨盆还需更接近同一延长线。",
              },
            ]}
            note="徒手状态风险低，但这个姿势会迁移到负重RDL，因此修正优先级高于增加负荷。"
          />

          <ExerciseCard
            index="04"
            title="弹力带肩环绕"
            meta="肩部活动 · 约12次"
            tone="adjust"
            status="身体稳定，背后端点补幅"
            good="双侧基本同步，躯干和下肢稳定；动作连续，未见明显疼痛性停顿。"
            adjust="进入身体后方时，可见侧肘明显弯曲，以屈肘代替肩关节活动度，说明当前阻力或握距偏强。"
            cue="换长一点的带，肘保持伸直，只做到无痛范围"
            evidence={[
              {
                src: "/evidence/0716/04-band-circle.png",
                alt: "弹力带肩环绕身体稳定与背后屈肘补幅标注",
                caption: "头顶阶段稳定；背后阶段应避免通过弯肘换取幅度。",
              },
            ]}
            note="可换更长或更轻的弹力带，也可以直接加宽握距。当前可见风险低。"
          />

          <ExerciseCard
            index="05"
            title="行进弓步"
            meta="单腿训练 · 约12步"
            tone="good"
            status="主体动作合格"
            good="大多数步前脚跟稳定，膝盖大致沿脚尖方向，后膝接近地面；躯干直立，后段深度仍能保持。"
            adjust="折返点在弓步底部斜向落脚并转动骨盆。正常行进阶段未见明显膝内扣，但足弓受力因距离较远无法判断。"
            cue="走到头先站直、转身，再开始下一步"
            evidence={[
              {
                src: "/evidence/0716/05-walking-lunge.png",
                alt: "行进弓步正常一步与折返点底部扭转对比标注",
                caption: "主体动作稳定；不要在弓步底部同时完成转向。",
              },
            ]}
            note="当前膝踝可见风险低，适合作为足球单腿训练；若以后加负重，更要把转身与下蹲分开。"
          />

          <ExerciseCard
            index="06"
            title="药球卷腹"
            meta="6kg · 腰腹训练"
            tone="adjust"
            status="下肢稳定，后段颈部代偿"
            good="药球在小腿上较稳定，髋膝位置保持，肩胛能够主动离地，下肢没有明显摆动借力。"
            adjust="回程偏快；后段手臂摆动增加，同时头颈前伸、下巴用力内收。腰背是否离垫因角度无法判断。"
            cue="回程数2秒，头颈跟着胸廓走"
            evidence={[
              {
                src: "/evidence/0716/06-ball-crunch.png",
                alt: "药球卷腹下肢稳定与后段头颈代偿标注",
                caption: "腿位与药球控制良好；后段应降低摆臂和颈部参与。",
              },
            ]}
            note="若慢速回程做不到，先减少次数或减轻药球，而不是用更快的手臂摆动完成。"
          />

          <ExerciseCard
            index="07"
            title="俄罗斯转体"
            meta="6kg · 旋转核心"
            tone="risk"
            status="负重圆背旋转"
            good="前段药球靠近身体，双脚尚能控制；除此之外，不需要为了凑“做得好”而美化当前姿势。"
            adjust="腰背从开始就明显圆起，并在该姿势下负重旋转；后段膝盖更贴胸、脚抬高、转动幅度缩短并出现身体摇摆。"
            cue="脚跟落地或减重；一旦摇摆立即停"
            evidence={[
              {
                src: "/evidence/0716/07-russian-twist.png",
                alt: "俄罗斯转体前段圆背与后段疲劳代偿标注",
                caption: "圆背从前段已经存在，后段膝腿代偿与摇摆进一步增加。",
              },
            ]}
            note="可见风险中等，为本次最高。更推荐用Pallof抗旋转或控制良好的绳索砍木替代。"
          />
        </div>

        <div className="session-callout">
          <span>今天的训练安排</span>
          <p>
            作为腿部、背部训练后的技术与核心日，今天轴向负荷低、整体疲劳可控，训练量合适。下次把弹力带肩环绕提前到肩部热身，其他负荷先不增加；俄罗斯转体直接回退或替换，不需要靠调整顺序保留它。
          </p>
        </div>
      </section>

      <section className="day-section previous-day" id="day-0715">
        <DayHeader
          date="07.15"
          label="DAY 02 · 背部力量 + 核心"
          title="完成目标次数，严格度还有提升空间"
          grade="合格偏好"
          summary="未见明显伤风险。背部训练总量充足，胸托划船的选择也保护了前一天训练后的下背。"
          priority="先去掉对握引体的摆腿和顶端仰头。"
          stats={["APP计时 2:34 · 录像跨度约56分钟", "总重量 7510kg*", "对握引体 26次", "胸托划船 40kg · 4×12", "视频可见风险：低"]}
        />

        <div className="audit-note">
          <span>记录补充后的修正</span>
          <div>
            <p>
              轻重量坐姿划船12kg×12已记录但没有独立视频；直臂下压实际4×12、可见3组；面拉实际3×12、可见2组；绳索卷腹实际为68kg×12和75kg×12、可见1组。未拍组只能确认完成，技术质量仍无法判断。
            </p>
            <p>
              <b>7510kg不能与昨天3718kg直接比较。</b>
              今天各器械标示重量合计5964kg，差额1546kg恰好约等于59.5kg×26次引体，说明APP大概率把体重计入了引体总重量，并不代表今天机械负荷约为昨天两倍。
            </p>
            <p>
              APP计时2小时34分与录像序列约56分钟不一致。若前者包含忘记结束计时或长时间空档，应以录像跨度判断训练密度；若确实连续训练2小时34分，则明显超过原计划，训练效率需要优先调整。
            </p>
          </div>
        </div>

        <div className="exercise-stack">
          <ExerciseCard
            index="01"
            title="肩胛引体"
            meta="热身 · 可见1段"
            tone="good"
            status="动作方向正确"
            good="手肘保持伸直，动作由肩胛下沉启动，幅度小而可控，没有直接屈肘拉成引体。"
            adjust="当前片段只足够判断动作质量，无法确认计划中的2×6是否全部完成。"
            cue="肘锁住，只让肩胛上下滑"
            evidence={[
              {
                src: "/evidence/0715/scapular-pullup.png",
                alt: "肩胛引体起始和肩胛下沉位置标注",
                caption: "肘角度基本不变，肩胛完成小幅下沉。",
              },
            ]}
          />

          <ExerciseCard
            index="02"
            title="对握引体"
            meta="主训练 · 8 / 7 / 6 / 5"
            tone="adjust"
            status="26次达标"
            good="四组总次数正好26次；可见次数没有明显半程，下降段基本受控，后两组仍保住了主要动作幅度。"
            adjust="每次都有轻微身体摆动，后组开始屈膝、脚向前；顶端用下巴找高度，颈部后仰。它们比次数本身更限制长期进步。"
            cue="夹臀收肋，胸骨靠近把手，不用下巴找高度"
            evidence={[
              {
                src: "/evidence/0715/pullup.png",
                alt: "对握引体稳定完成和末组摆腿仰头标注",
                caption: "左：完成高度稳定。右：末组摆腿与仰头更明显。",
              },
            ]}
            note="下次保持26次目标，不加次数、不加重量；先让每次起止位置更安静。"
          />

          <ExerciseCard
            index="03"
            title="胸托划船"
            meta="40kg · 4×12"
            tone="adjust"
            status="力量输出稳定"
            good="四组都完成12次，左右同步、肘部向后，末组没有明显缩短幅度或耸肩。"
            adjust="回程时躯干跟着把手前移、上背变圆；顶端多数停顿不足1秒，后组节奏更快。后方角度无法确认胸口是否始终贴垫。"
            cue="胸骨留在垫上，顶端真停1秒，回程2秒"
            evidence={[
              {
                src: "/evidence/0715/row.png",
                alt: "胸托划船顶端收缩和回程躯干前移标注",
                caption: "收缩位置稳定；回程时需把胸口固定得更彻底。",
              },
            ]}
            note="40kg继续用，不需要加重量。先把每组10—12次做成同一节奏。"
          />

          <ExerciseCard
            index="04"
            title="直臂下压"
            meta="26kg · 记录4×12 / 可见3组"
            tone="adjust"
            status="路径正确"
            good="把手落向大腿，肘部保持轻微弯曲且角度较稳定，顶端回放充分，没有明显耸肩。"
            adjust="身体在顶端更前倾、底端更直立，后半组速度变快。画面裁掉了骨盆和大部分腰椎，是否挺腰借力无法判断。"
            cue="髋角度锁住，肋骨别跟把手一起抬"
            evidence={[
              {
                src: "/evidence/0715/straight-arm.png",
                alt: "直臂下压正确路径和躯干角度变化标注",
                caption: "手臂路径合格；躯干应在整次动作中保持同一角度。",
              },
            ]}
            note="计划是3组，实际记录4组；额外第4组没有必要。下次恢复3×10—12，宁可少做两次也不要为凑次数加速。"
          />

          <ExerciseCard
            index="05"
            title="面拉"
            meta="26kg · 记录3×12 / 可见2组"
            tone="adjust"
            status="稳定但更像高位划船"
            good="绳索拉到面部高度，站姿稳定，未见明显后仰、耸肩或身体借力。"
            adjust="双手最后仍停在脸前，前臂偏水平，肩外旋不够；因此动作更偏向高位划船。记录确认第3组完成，但该组没有视频，技术质量无法判断。"
            cue="拇指去耳后，手腕略高于肘"
            evidence={[
              {
                src: "/evidence/0715/face-pull.png",
                alt: "面拉到脸高度但外旋不足标注",
                caption: "拉到脸的方向正确；终点还需把绳子真正拉开。",
              },
            ]}
            note="如果做不到终点姿势，下一格减轻重量，而不是向后仰完成。"
          />

          <ExerciseCard
            index="06"
            title="跪姿绳索卷腹"
            meta="68kg×12 / 75kg×12 · 可见1组"
            tone="good"
            status="可见组幅度保持"
            good="主动屈曲躯干，髋部位置基本稳定，绳索固定在头侧，没有明显用手臂往下拽；末次幅度仍完整。"
            adjust="记录确认实际做了2组，因此总量并不只是一组；但另一组没有视频。核心刺激仍全部来自躯干屈曲，缺少足球更需要的抗旋转与抗伸展。"
            cue="肋骨卷向骨盆，髋别往后坐"
            evidence={[
              {
                src: "/evidence/0715/crunch.png",
                alt: "跪姿绳索卷腹第一和第十二次幅度对比",
                caption: "第一与第十二次的最低点接近，说明末组控制尚可。",
              },
            ]}
            note="若更强调足球表现，下次把多出的第4组直臂下压换成2组Pallof press或死虫，不增加整堂课总量。"
          />

          <ExerciseCard
            index="07"
            title="放松动作"
            meta="背阔肌拉伸 + 结束动作"
            tone="limited"
            status="一个正确，一个不一致"
            good="凳上跪姿背阔肌拉伸时臀部后坐、腰椎没有明显塌陷，约39秒的持续时间合格。"
            adjust="最后一段并不是计划中的“儿童式侧向伸展”，而是单臂胸肩旋转拉伸。动作本身不危险，但训练目标不同。"
            cue="做儿童式时臀坐脚跟，双手一起移向一侧"
            evidence={[
              {
                src: "/evidence/0715/cooldown.png",
                alt: "正确背阔肌拉伸与计划动作不一致对比标注",
                caption: "左：背阔肌拉伸正确。右：实际是胸肩旋转拉伸。",
              },
            ]}
          />
        </div>

        <div className="session-callout">
          <span>今天的训练安排</span>
          <p>
            动作顺序合理，胸托版本降低了昨天RDL后下背的重复负担。补充记录确认总量高于最初从视频判断的结果：直臂下压多做1组，面拉和卷腹则都完成了未拍组。下一次维持引体与划船重量，直臂下压恢复计划的3组；时间优先留给引体严格度和划船节奏。
          </p>
        </div>
      </section>

      <section className="day-section previous-day" id="day-0714">
        <DayHeader
          date="07.14"
          label="DAY 01 · 腿部力量"
          title="动作基础扎实，训练效率比动作风险更值得调整"
          grade="优秀"
          summary="深蹲、RDL与腿弯举均未见明显膝、踝、髋或腰椎风险；主要动作的稳定性高于当前负荷要求。"
          priority="减少深蹲热身疲劳，并补足分腿动作的正面观察与有效组。"
          stats={["46分钟", "总训练量 3718kg", "平均心率 91", "视频可见风险：低"]}
        />

        <div className="exercise-stack compact-stack">
          <ExerciseCard
            index="01"
            title="杠铃深蹲"
            meta="工作组 50kg×8 / 50kg×6"
            tone="good"
            status="技术优秀"
            good="深度稳定，膝盖沿脚尖方向移动；未见明显膝内扣、左右偏移或臀部先抬。起身时胸髋同步。"
            adjust="斜后方角度无法确认脚掌三点压力，也无法精确判断最低点细微骨盆变化。动作本身暂不需要降重。"
            cue="保持现在的胸髋同步"
            evidence={[
              {
                src: "/evidence/0714/squat-bottom.png",
                alt: "杠铃深蹲最低点膝轨迹和深度标注",
                caption: "最低点：深度合适，膝盖与脚尖方向一致。",
              },
              {
                src: "/evidence/0714/squat-ascent.png",
                alt: "杠铃深蹲起身胸髋同步标注",
                caption: "起身：胸与髋同步上升，没有早安式代偿。",
              },
            ]}
            note="编排需改：20、30、40kg都做10次偏费体力。下次可用20kg×8—10、30kg×5、40kg×3—5，再进工作组。"
          />

          <ExerciseCard
            index="02"
            title="罗马尼亚硬拉 / RDL"
            meta="50kg · 记录7 / 8 / 5"
            tone="good"
            status="髋铰链清晰"
            good="臀部向后、胫骨接近垂直，杠铃贴近腿部；脊柱保持中立，下降范围没有超过当前柔韧能力，顶端也未过度后仰。"
            adjust="最低点视线略偏高，颈部与胸椎没有完全延续同一条线。记录中的第3组50kg×5未拍到，疲劳下动作无法判断。"
            cue="最低点看前下方，后脑—胸椎—骨盆同线"
            evidence={[
              {
                src: "/evidence/0714/rdl.png",
                alt: "罗马尼亚硬拉髋折叠与视线修正标注",
                caption: "髋铰链和杠铃路径都好；只需把视线略微下收。",
              },
            ]}
          />

          <ExerciseCard
            index="03"
            title="保加利亚分腿蹲"
            meta="7.5kg · 记录8 / 8"
            tone="limited"
            status="侧面稳定，正面未知"
            good="前脚距离合适、脚跟稳定，身体接近垂直下降；后腿主要用于平衡，躯干没有明显左右晃动。适合作为足球单腿力量训练。"
            adjust="侧后方角度看不到正面的膝内扣、足弓塌陷或骨盆旋转，因此膝盖风险只能判断为“当前画面未见异常”。"
            cue="下次从前方30—45°补拍一组"
            evidence={[
              {
                src: "/evidence/0714/bss-good.png",
                alt: "保加利亚分腿蹲侧面下蹲路径标注",
                caption: "侧面：前脚距离与垂直下降路径合适。",
              },
              {
                src: "/evidence/0714/bss-angle.png",
                alt: "保加利亚分腿蹲建议正前方三十到四十五度拍摄示意",
                caption: "下次角度：补看膝盖、足弓与骨盆的正面控制。",
              },
            ]}
            note="若训练记录中的两组其实是左右腿各1组，足球表现所需的单腿训练量偏少；可调整为每侧2×8。"
          />

          <ExerciseCard
            index="04"
            title="俯卧腿弯举"
            meta="26kg · 记录11 / 12"
            tone="good"
            status="骨盆稳定"
            good="骨盆贴垫，未见明显抬臀借力；滚轴位置合适，向心阶段控制清楚。"
            adjust="不同次数的下降速度不一致，部分约1秒，末次才接近2秒。另有一组未拍，无法评价。"
            cue="每一次下降都数满2秒"
            evidence={[
              {
                src: "/evidence/0714/leg-curl.png",
                alt: "俯卧腿弯举骨盆稳定与离心节奏标注",
                caption: "骨盆控制合格；把离心速度统一到约2秒。",
              },
            ]}
          />
        </div>

        <div className="session-callout">
          <span>数据带来的新结论</span>
          <p>
            46分钟、3718kg与平均心率91说明这是一堂局部负荷充足、心肺压力较低的力量课；但它们不能单独证明恢复充分。真正需要优化的是疲劳分配：少做深蹲热身次数，把体力留给工作组和每侧第2组分腿蹲。
          </p>
        </div>
      </section>

      <section className="next-section" id="summary">
        <p className="section-kicker">NEXT SESSION</p>
        <h2>下次训练，只改最值钱的三件事。</h2>
        <div className="next-grid">
          <article>
            <span>01 · 保持</span>
            <h3>主动作重量先不动</h3>
            <p>深蹲、RDL、划船与行进弓步的主体质量都能保持。继续保留余力，不需要用加重验证训练有效。</p>
          </article>
          <article>
            <span>02 · 改进</span>
            <h3>把颈、肋骨和髋对齐</h3>
            <p>髋铰链时目光前下方、先收肋；绳索转体时胸骨留在骨盆上方，让髋和后脚跟一起转。</p>
          </article>
          <article className="priority-card">
            <span>03 · 最高优先级</span>
            <h3>替换俄罗斯转体</h3>
            <p>当前6kg版本把负重、圆背与旋转叠加。先换成Pallof抗旋转或绳索砍木，再谈增加核心训练量。</p>
          </article>
        </div>

        <div className="football-note">
          <span>服务足球表现</span>
          <p>
            三天内容覆盖双侧力量、后链、单腿稳定、上背和旋转控制，整体方向正确。07.16的行进弓步与动态转体训练具有直接价值；最需要补的是更高质量的抗旋转与抗伸展，而不是继续增加负重卷腹或俄罗斯转体。
          </p>
        </div>
      </section>

      <footer>
        <p>FORM CHECK · 训练动作复盘</p>
        <p>结论仅基于当前视频角度与训练记录；无法看见的关节位置均明确标记，不替代医疗诊断。</p>
      </footer>
    </main>
  );
}
