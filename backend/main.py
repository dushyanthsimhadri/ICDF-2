import json
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime

from backend.database import engine, Base, get_db
from backend.models import (
    WorkforceRole, PortfolioItem, TaskItem, ApprovalRequest, 
    MeetingNote, AgentMetric, CustomAgent, ReleasePipeline, 
    GovernanceViolation, TenantConfiguration,
    DecisionRecord, ExecutionEvent, MarketplaceTemplate,
    Board, BoardMember, BoardNote, BoardComment, BoardConnection, BoardSnapshot
)
from backend.schemas import (
    WorkforceRoleOut, WorkforceRoleUpdate,
    PortfolioItemBase, PortfolioItemOut, TaskItemCreate, TaskItemOut,
    ApprovalRequestOut, ApprovalRequestUpdate,
    MeetingNoteCreate, MeetingNoteOut,
    AgentMetricOut, ScenarioCompareRequest,
    CustomAgentCreate, CustomAgentOut,
    ReleasePipelineUpdate, ReleasePipelineOut,
    GovernanceViolationOut,
    DecisionRecordCreate, DecisionRecordOut,
    ExecutionEventCreate, ExecutionEventOut,
    MarketplaceTemplateOut,
    BoardCreate, BoardOut, BoardNoteCreate, BoardNoteOut,
    BoardCommentCreate, BoardCommentOut, BoardConnectionCreate, BoardConnectionOut,
    BoardSnapshotCreate, BoardSnapshotOut, BoardSyncPayload,
    VoiceParseRequest, TranscriptUploadRequest, BoardReviewOut, BoardExecutionResult
)
from backend.agent_engine import (
    generate_prd_brd_stories,
    analyze_meeting_transcript,
    generate_approval_summary,
    simulate_scenarios
)

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ICDF 4.0 Backend", version="4.0.0")

# Enable CORS for Next.js frontend calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------
# Database Seeding Logic
# ---------------------------------------------------------------------
@app.on_event("startup")
def seed_database():
    db = next(get_db())
    try:
        # 1. Seed Workforce Roles
        if db.query(WorkforceRole).count() == 0:
            roles = [
                WorkforceRole(name="CEO", mode="Human", autonomy_pct=0, approval_required=False, ai_model="None", status="Active", efficiency=100.0, cost_savings=0.00),
                WorkforceRole(name="COO", mode="Human", autonomy_pct=0, approval_required=False, ai_model="None", status="Active", efficiency=98.0, cost_savings=0.00),
                WorkforceRole(name="CTO", mode="Hybrid", autonomy_pct=30, approval_required=True, ai_model="llama3", status="Active", efficiency=92.5, cost_savings=4000.00),
                WorkforceRole(name="Business Analyst", mode="AI", autonomy_pct=90, approval_required=True, ai_model="qwen3:8b", status="Active", efficiency=95.2, cost_savings=1800.00),
                WorkforceRole(name="Product Manager", mode="Hybrid", autonomy_pct=70, approval_required=True, ai_model="llama3", status="Waiting Approval", efficiency=88.5, cost_savings=1200.00),
                WorkforceRole(name="Product Owner", mode="Human", autonomy_pct=0, approval_required=False, ai_model="None", status="Active", efficiency=85.0, cost_savings=0.00),
                WorkforceRole(name="Architect", mode="Hybrid", autonomy_pct=60, approval_required=True, ai_model="qwen3:8b", status="Active", efficiency=91.0, cost_savings=2100.00),
                WorkforceRole(name="Developer", mode="Human", autonomy_pct=10, approval_required=False, ai_model="None", status="Active", efficiency=80.0, cost_savings=0.00),
                WorkforceRole(name="QA", mode="AI", autonomy_pct=100, approval_required=False, ai_model="llama3", status="Active", efficiency=98.1, cost_savings=3400.00),
                WorkforceRole(name="DevOps", mode="Hybrid", autonomy_pct=80, approval_required=True, ai_model="qwen3:8b", status="Blocked", efficiency=89.3, cost_savings=2600.00),
                WorkforceRole(name="Governance", mode="AI", autonomy_pct=95, approval_required=True, ai_model="qwen3:8b", status="Active", efficiency=96.4, cost_savings=5000.00),
                WorkforceRole(name="Dev Lead", mode="Hybrid", autonomy_pct=50, approval_required=True, ai_model="llama3", status="Active", efficiency=90.0, cost_savings=1500.00),
                WorkforceRole(name="Admin", mode="Human", autonomy_pct=0, approval_required=False, ai_model="None", status="Active", efficiency=100.0, cost_savings=0.00),
            ]
            db.add_all(roles)
            db.commit()

        # 2. Seed Portfolio Items (Missions in v4.0)
        if db.query(PortfolioItem).count() == 0:
            portfolios = [
                PortfolioItem(name="Launch Core Product v4.0", type="Portfolio", status="On Track", progress=65, risk_score=25, cost=450000.00, budget=600000.00, dependencies="[]"),
                PortfolioItem(name="Encrypt Biometric Database", type="Program", status="At Risk", progress=48, risk_score=55, cost=210000.00, budget=300000.00, dependencies='["Compliance Gateways"]'),
                PortfolioItem(name="Establish AI Agent Workforce Integration", type="Project", status="On Track", progress=72, risk_score=15, cost=95000.00, budget=120000.00, dependencies="[]"),
                PortfolioItem(name="Compliance Gateways Automation", type="Strategic Initiative", status="Critical", progress=30, risk_score=75, cost=40000.00, budget=90000.00, dependencies="[]"),
            ]
            db.add_all(portfolios)
            db.commit()

        # 3. Seed AI Agent metrics (Digital Employees in v4.0)
        if db.query(AgentMetric).count() == 0:
            agents = [
                AgentMetric(agent_role="AI Product Manager", status="Idle", assigned_work="None", completion_rate=92.4, approval_rate=88.1, success_rate=90.5, cost_savings=3200.00),
                AgentMetric(agent_role="AI Product Owner", status="Idle", assigned_work="None", completion_rate=95.0, approval_rate=92.0, success_rate=93.8, cost_savings=2800.00),
                AgentMetric(agent_role="AI Business Analyst", status="Analyzing", assigned_work="User Story Grooming", completion_rate=98.1, approval_rate=95.6, success_rate=97.2, cost_savings=4100.00),
                AgentMetric(agent_role="AI Architect", status="Idle", assigned_work="None", completion_rate=88.5, approval_rate=80.2, success_rate=85.0, cost_savings=5500.00),
                AgentMetric(agent_role="AI Developer", status="Generating Code", assigned_work="Refactoring API middleware", completion_rate=90.2, approval_rate=85.5, success_rate=87.1, cost_savings=7800.00),
                AgentMetric(agent_role="AI QA Lead", status="Testing", assigned_work="Integration test suites", completion_rate=99.1, approval_rate=97.4, success_rate=98.5, cost_savings=9200.00),
                AgentMetric(agent_role="AI DevOps Engineer", status="Deploying", assigned_work="Docker health probes", completion_rate=97.0, approval_rate=94.2, success_rate=96.0, cost_savings=8400.00),
                AgentMetric(agent_role="AI Release Manager", status="Reviewing", assigned_work="Roadmap velocity check", completion_rate=94.0, approval_rate=91.0, success_rate=93.2, cost_savings=5000.00),
                AgentMetric(agent_role="AI Governance Officer", status="Idle", assigned_work="None", completion_rate=100.0, approval_rate=99.0, success_rate=99.5, cost_savings=11000.00),
                AgentMetric(agent_role="AI Dev Lead", status="Reviewing", assigned_work="Security vulnerability audit", completion_rate=94.5, approval_rate=90.0, success_rate=92.1, cost_savings=4600.00),
                AgentMetric(agent_role="AI Administrator", status="Idle", assigned_work="None", completion_rate=99.8, approval_rate=99.5, success_rate=99.7, cost_savings=6000.00)
            ]
            db.add_all(agents)
            db.commit()

        # 4. Seed Tasks/Backlog
        if db.query(TaskItem).count() == 0:
            tasks = [
                TaskItem(title="Define ICDF Integration Layer Schema", type="PRD", content="Markdown content defining API contracts...", status="Done", priority="High", assigned_role="Product Manager"),
                TaskItem(title="Write CI/CD Compliance Quality Gates", type="Task", content="Ensure pipeline scripts fail if AI risk thresholds exceed 35%...", status="In Progress", priority="High", assigned_role="DevOps"),
                TaskItem(title="Fix CSS styling in Delivery Road layout", type="Bug", content="Glassmorphic overlay cuts off the Rocket vehicle SVG transition.", status="Backlog", priority="Medium", assigned_role="Developer")
            ]
            db.add_all(tasks)
            db.commit()

        # 5. Seed Approvals
        if db.query(ApprovalRequest).count() == 0:
            approvals = [
                ApprovalRequest(item_title="ICDF Delivery Road Telemetry", item_type="PRD", chain_step="PM", status="Pending", ai_summary="AI PM Agent recommends approving this as it resolves all visual dashboard constraints.", comments=""),
                ApprovalRequest(item_title="Multi-Cloud Tenant Schemas", item_type="Architecture Review", chain_step="Architect", status="Pending", ai_summary="AI Architect Agent recommends approval. Design matches security audit guidelines.", comments=""),
            ]
            db.add_all(approvals)
            db.commit()

        # 6. Seed Release Pipelines
        if db.query(ReleasePipeline).count() == 0:
            pipelines = [
                ReleasePipeline(name="Core OS Deployment Pipeline", version="v4.1-beta", status="Deploying", readiness_score=85, quality_gate="Passed", compliance_gate="Passed", risk_gate="Passed", rollback_status="Inactive"),
                ReleasePipeline(name="Billing Service Patch", version="v3.4.9", status="Ready", readiness_score=94, quality_gate="Passed", compliance_gate="Passed", risk_gate="Warning", rollback_status="Inactive"),
                ReleasePipeline(name="Authentication Service Redesign", version="v5.0.0-alpha", status="Rollback", readiness_score=40, quality_gate="Failed", compliance_gate="Passed", risk_gate="Failed", rollback_status="Active")
            ]
            db.add_all(pipelines)
            db.commit()

        # 7. Seed Governance Violations
        if db.query(GovernanceViolation).count() == 0:
            violations = [
                GovernanceViolation(rule_name="Developer Autonomy Overrun", category="Autonomy Limit Override", severity="Warning", status="Open", details="AI Developer Agent triggered a deploy job exceeding the $100/day execution limit threshold."),
                GovernanceViolation(rule_name="Unapproved API Hook in PRD", category="Process compliance", severity="Critical", status="Open", details="QA Agent detected direct database calls bypassing the middleware verification gate.")
            ]
            db.add_all(violations)
            db.commit()

        # 8. Seed Custom Agents
        if db.query(CustomAgent).count() == 0:
            custom = [
                CustomAgent(name="AI Security Auditor", designation="Security Specialist", department="Compliance", skills="Vulnerability scanners, static analysis", tools="SonarQube, OWASP Zed", memory="Short-term Window", knowledge_base="SOC2 compliance guide", approval_workflow="CTO Review", autonomy_pct=75, execution_limits="$200/day", model_selection="llama3")
            ]
            db.add_all(custom)
            db.commit()

        # 9. Seed Decisions (New in v4.0)
        if db.query(DecisionRecord).count() == 0:
            decisions = [
                DecisionRecord(decision="Adopt SQLite for local multi-tenant isolation", owner="CTO (Hybrid)", impact="Medium", reason="SQLite offers zero-config portability and perfect tenant data encapsulation on disk.", ai_summary="AI Architect Agent recommends SQLite for standalone local demo execution pipelines. Scalable to PostgreSQL via env mapping."),
                DecisionRecord(decision="Promote QA Lead to AI-Autonomous mode", owner="CEO (Human)", impact="High", reason="Automation test suite code coverage reached 99.1% with zero compliance warnings.", ai_summary="AI Governance Officer approved QA autonomoy increase. QA success rate is 98.5%.")
            ]
            db.add_all(decisions)
            db.commit()

        # 10. Seed Execution Events (New in v4.0)
        if db.query(ExecutionEvent).count() == 0:
            events = [
                ExecutionEvent(event_type="Requirement Created", details="AI Business Analyst drafted User Story 'Dynamic Mode Swap' under Stark Industries tenant context."),
                ExecutionEvent(event_type="PRD Generated", details="AI Product Manager generated Product Requirements Document for 'Biometric Identity Node' in markdown format."),
                ExecutionEvent(event_type="Code Generated", details="AI Developer completed uvicorn API endpoint integrations for Decisions schema validations."),
                ExecutionEvent(event_type="Testing Complete", details="AI QA Lead completed integration verification suites with 100% assertion coverage."),
                ExecutionEvent(event_type="Deployment Complete", details="AI DevOps deployed updated container package to local Kubernetes cluster.")
            ]
            db.add_all(events)
            db.commit()

        # 11. Seed Marketplace Templates (New in v4.0)
        if db.query(MarketplaceTemplate).count() == 0:
            templates = [
                MarketplaceTemplate(
                    name="Startup Workforce", 
                    description="Optimized for velocity. Minimal approvals. Developer and QA operate autonomously, PM is Hybrid.", 
                    roles_mix='{"Developer": "AI", "QA": "AI", "Product Manager": "Hybrid", "DevOps": "AI", "Architect": "Human"}',
                    cost_ratio=0.65
                ),
                MarketplaceTemplate(
                    name="Enterprise Workforce", 
                    description="Governed compliance focus. All deployment gates require Architect and Manager approvals.", 
                    roles_mix='{"Developer": "Human", "QA": "Hybrid", "Product Manager": "Hybrid", "DevOps": "Hybrid", "Architect": "Hybrid"}',
                    cost_ratio=0.30
                ),
                MarketplaceTemplate(
                    name="DevOps Workforce", 
                    description="Infrastructure-first setup. Full autonomy configured for DevOps and QA to achieve high delivery frequency.", 
                    roles_mix='{"Developer": "Human", "QA": "AI", "Product Manager": "Human", "DevOps": "AI", "Architect": "Hybrid"}',
                    cost_ratio=0.55
                )
            ]
            db.add_all(templates)
            db.commit()

    finally:
        db.close()

# ---------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------

# 1. Workforce Command Center
@app.get("/api/workforce", response_model=List[WorkforceRoleOut])
def get_workforce(db: Session = Depends(get_db)):
    return db.query(WorkforceRole).all()

@app.put("/api/workforce/{role_id}", response_model=WorkforceRoleOut)
def update_workforce_role(role_id: int, role_update: WorkforceRoleUpdate, db: Session = Depends(get_db)):
    role = db.query(WorkforceRole).filter(WorkforceRole.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    
    update_data = role_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(role, key, value)
    
    db.commit()
    db.refresh(role)
    return role

@app.get("/api/workforce/efficiency")
def get_workforce_efficiency(db: Session = Depends(get_db)):
    roles = db.query(WorkforceRole).all()
    ai_count = sum(1 for r in roles if r.mode == "AI")
    hybrid_count = sum(1 for r in roles if r.mode == "Hybrid")
    human_count = sum(1 for r in roles if r.mode == "Human")
    
    avg_efficiency = sum(r.efficiency for r in roles) / len(roles) if roles else 0
    total_savings = sum(r.cost_savings for r in roles)
    
    custom_agents = db.query(CustomAgent).all()
    total_savings += len(custom_agents) * 500.00
    
    total_roles = len(roles) if roles else 1
    adoption_score = ((ai_count * 1.0 + hybrid_count * 0.5) / total_roles) * 100
    
    return {
        "ai_count": ai_count,
        "hybrid_count": hybrid_count,
        "human_count": human_count,
        "average_efficiency": round(avg_efficiency, 1),
        "total_savings": round(total_savings, 2),
        "ai_adoption_score": round(adoption_score, 1)
    }

# 2. Product Brain
@app.post("/api/product/generate", response_model=TaskItemOut)
def generate_product_doc(payload: TaskItemCreate, db: Session = Depends(get_db)):
    role_mode = "AI"
    role = db.query(WorkforceRole).filter(WorkforceRole.name == payload.assigned_role).first()
    if role:
        role_mode = role.mode
        
    doc_content = generate_prd_brd_stories(payload.title, payload.type, role_mode)
    
    new_task = TaskItem(
        title=payload.title,
        type=payload.type,
        content=doc_content,
        status=payload.status,
        priority=payload.priority,
        assigned_role=payload.assigned_role
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    
    # Pre-populate Execution Event feed
    event = ExecutionEvent(
        event_type="PRD Generated" if payload.type == "PRD" else "Requirement Created",
        details=f"AI Product Agent automatically drafted {payload.type} for '{payload.title}'."
    )
    db.add(event)
    db.commit()

    if role_mode == "Hybrid":
        summary = generate_approval_summary(payload.title, payload.type, payload.assigned_role)
        approval = ApprovalRequest(
            item_id=new_task.id,
            item_type=payload.type,
            item_title=payload.title,
            chain_step=payload.assigned_role,
            status="Pending",
            ai_summary=summary
        )
        db.add(approval)
        db.commit()
        
    return new_task

@app.get("/api/product/tasks", response_model=List[TaskItemOut])
def get_tasks(db: Session = Depends(get_db)):
    return db.query(TaskItem).order_by(TaskItem.id.desc()).all()

@app.delete("/api/product/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.query(TaskItem).filter(TaskItem.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()
    return {"detail": "Task deleted successfully"}

# 3. Portfolio Workspace (Missions)
@app.get("/api/portfolio", response_model=List[PortfolioItemOut])
def get_portfolio(db: Session = Depends(get_db)):
    return db.query(PortfolioItem).all()

@app.post("/api/portfolio", response_model=PortfolioItemOut)
def create_portfolio_item(item: PortfolioItemBase, db: Session = Depends(get_db)):
    db_item = PortfolioItem(**item.dict())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

# 4. Delivery Command Center
@app.get("/api/delivery/status")
def get_delivery_status(db: Session = Depends(get_db)):
    roles = db.query(WorkforceRole).all()
    ai_count = sum(1 for r in roles if r.mode == "AI")
    hybrid_count = sum(1 for r in roles if r.mode == "Hybrid")
    
    base_velocity = 50
    bonus_velocity = (ai_count * 12) + (hybrid_count * 6)
    velocity = base_velocity + bonus_velocity
    
    if velocity < 60:
        stage = "Construction"
    elif velocity < 75:
        stage = "Cycle"
    elif velocity < 88:
        stage = "Bike"
    elif velocity < 105:
        stage = "Car"
    else:
        stage = "Rocket"
        
    blockers = db.query(WorkforceRole).filter(WorkforceRole.status == "Blocked").count()
    
    portfolios = db.query(PortfolioItem).all()
    avg_risk = sum(p.risk_score for p in portfolios) / len(portfolios) if portfolios else 20
    confidence = max(10, min(99, 100 - (blockers * 15) - (avg_risk * 0.35)))
    
    return {
        "velocity": velocity,
        "stage": stage,
        "eta_days": max(3, int(1500 / velocity)),
        "delivery_confidence": round(confidence, 1),
        "blockers_count": blockers,
        "avg_risk": round(avg_risk, 1)
    }

# 5. Meeting Intelligence
@app.post("/api/meeting/upload", response_model=MeetingNoteOut)
def upload_meeting(payload: MeetingNoteCreate, db: Session = Depends(get_db)):
    insights = analyze_meeting_transcript(payload.transcript)
    new_note = MeetingNote(
        title=payload.title,
        transcript=payload.transcript,
        summary=insights["summary"],
        decisions=insights["decisions"],
        risks=insights["risks"],
        action_items=insights["action_items"],
        requirements=insights["requirements"]
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)
    return new_note

@app.get("/api/meeting/notes", response_model=List[MeetingNoteOut])
def get_meeting_notes(db: Session = Depends(get_db)):
    return db.query(MeetingNote).order_by(MeetingNote.id.desc()).all()

# 6. Scenario Planning
@app.post("/api/scenarios/simulate")
def simulate_workforce_scenarios(payload: ScenarioCompareRequest):
    return simulate_scenarios(payload.scenario_a, payload.scenario_b, payload.scenario_c)

# 7. Approval Workbench
@app.get("/api/approvals", response_model=List[ApprovalRequestOut])
def get_approvals(db: Session = Depends(get_db)):
    return db.query(ApprovalRequest).order_by(ApprovalRequest.id.desc()).all()

@app.put("/api/approvals/{request_id}", response_model=ApprovalRequestOut)
def update_approval_status(request_id: int, payload: ApprovalRequestUpdate, db: Session = Depends(get_db)):
    request = db.query(ApprovalRequest).filter(ApprovalRequest.id == request_id).first()
    if not request:
        raise HTTPException(status_code=404, detail="Approval request not found")
        
    request.status = payload.status
    request.comments = payload.comments
    
    if payload.status == "Approved" and request.item_id:
        task = db.query(TaskItem).filter(TaskItem.id == request.item_id).first()
        if task:
            task.status = "In Progress"
            
    db.commit()
    db.refresh(request)
    return request

# 8. System & Agents
@app.get("/api/system/health")
def get_system_health(db: Session = Depends(get_db)):
    open_violations = db.query(GovernanceViolation).filter(GovernanceViolation.status == "Open").count()
    status_app = "Healthy" if open_violations == 0 else "Warning"
    
    return {
        "application_status": status_app,
        "database_status": "Connected (SQLite)",
        "ai_agent_status": "Active",
        "infrastructure_status": "Operational (Kubernetes Pod ID: icdf-agent-5b7f)",
        "integration_status": "Active",
        "uptime_seconds": 13920,
        "active_connections": 18
    }

@app.get("/api/system/agents", response_model=List[AgentMetricOut])
def get_agents(db: Session = Depends(get_db)):
    return db.query(AgentMetric).all()

@app.get("/api/custom-agents", response_model=List[CustomAgentOut])
def get_custom_agents(db: Session = Depends(get_db)):
    return db.query(CustomAgent).all()

@app.post("/api/custom-agents", response_model=CustomAgentOut)
def create_custom_agent(payload: CustomAgentCreate, db: Session = Depends(get_db)):
    exists = db.query(CustomAgent).filter(CustomAgent.name == payload.name).first()
    if exists:
        raise HTTPException(status_code=400, detail="An agent with this name already exists.")
        
    new_agent = CustomAgent(**payload.dict())
    db.add(new_agent)
    db.commit()
    db.refresh(new_agent)
    return new_agent

@app.get("/api/releases", response_model=List[ReleasePipelineOut])
def get_release_pipelines(db: Session = Depends(get_db)):
    return db.query(ReleasePipeline).all()

@app.put("/api/releases/{release_id}", response_model=ReleasePipelineOut)
def update_release_pipeline(release_id: int, payload: ReleasePipelineUpdate, db: Session = Depends(get_db)):
    pipeline = db.query(ReleasePipeline).filter(ReleasePipeline.id == release_id).first()
    if not pipeline:
        raise HTTPException(status_code=404, detail="Release pipeline not found")
        
    update_data = payload.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(pipeline, key, value)
        
    db.commit()
    db.refresh(pipeline)
    return pipeline

@app.get("/api/governance/violations", response_model=List[GovernanceViolationOut])
def get_governance_violations(db: Session = Depends(get_db)):
    return db.query(GovernanceViolation).order_by(GovernanceViolation.id.desc()).all()

@app.put("/api/governance/violations/{violation_id}/resolve", response_model=GovernanceViolationOut)
def resolve_violation(violation_id: int, db: Session = Depends(get_db)):
    violation = db.query(GovernanceViolation).filter(GovernanceViolation.id == violation_id).first()
    if not violation:
        raise HTTPException(status_code=404, detail="Violation not found")
        
    violation.status = "Mitigated"
    db.commit()
    db.refresh(violation)
    return violation

@app.post("/api/governance/violations", response_model=GovernanceViolationOut)
def trigger_mock_violation(db: Session = Depends(get_db)):
    violation = GovernanceViolation(
        rule_name="Unapproved code deployment to production",
        category="Security",
        severity="Critical",
        status="Open",
        details="AI Developer Agent triggered Git commit merge directly to production branch bypassing Architect validation."
    )
    db.add(violation)
    db.commit()
    db.refresh(violation)
    return violation

@app.get("/api/tenants")
def get_tenants():
    return [
        {"id": "acme", "name": "Acme Corp (Enterprise Tenant)"},
        {"id": "cyberdyne", "name": "Cyberdyne Systems (AI Core Labs)"},
        {"id": "stark", "name": "Stark Industries (R&D Labs)"},
        {"id": "umbrella", "name": "Umbrella Corp (Bio-Chemical Workspace)"}
    ]

# ---------------------------------------------------------------------
# ICDF 4.0 Brand New Endpoints
# ---------------------------------------------------------------------

# A. Decisions Router
@app.get("/api/decisions", response_model=List[DecisionRecordOut])
def get_decisions(db: Session = Depends(get_db)):
    return db.query(DecisionRecord).order_by(DecisionRecord.id.desc()).all()

@app.post("/api/decisions", response_model=DecisionRecordOut)
def create_decision(payload: DecisionRecordCreate, db: Session = Depends(get_db)):
    # Calculate mock AI summary if empty
    ai_summary = payload.ai_summary or f"AI Governance Agent recommends approving this decision due to high efficiency ratings (+15%)."
    new_dec = DecisionRecord(
        decision=payload.decision,
        owner=payload.owner,
        impact=payload.impact,
        reason=payload.reason,
        ai_summary=ai_summary
    )
    db.add(new_dec)
    db.commit()
    db.refresh(new_dec)
    return new_dec

# B. Execution Event Router
@app.get("/api/execution/events", response_model=List[ExecutionEventOut])
def get_execution_events(db: Session = Depends(get_db)):
    return db.query(ExecutionEvent).order_by(ExecutionEvent.id.desc()).all()

@app.post("/api/execution/events", response_model=ExecutionEventOut)
def create_execution_event(payload: ExecutionEventCreate, db: Session = Depends(get_db)):
    event = ExecutionEvent(
        event_type=payload.event_type,
        details=payload.details
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

# C. Agent Marketplace Router
@app.get("/api/marketplace/templates")
def get_marketplace_templates(db: Session = Depends(get_db)):
    return db.query(MarketplaceTemplate).all()

@app.post("/api/marketplace/deploy/{template_id}")
def deploy_marketplace_template(template_id: int, db: Session = Depends(get_db)):
    template = db.query(MarketplaceTemplate).filter(MarketplaceTemplate.id == template_id).first()
    if not template:
        raise HTTPException(status_code=404, detail="Workforce template not found")
        
    roles_mix = json.loads(template.roles_mix)
    
    # Dynamic overwrite workforce roles mode based on template
    for role_name, mode in roles_mix.items():
        role = db.query(WorkforceRole).filter(WorkforceRole.name == role_name).first()
        if role:
            role.mode = mode
            if mode == "AI":
                role.autonomy_pct = 90
                role.approval_required = False
                role.ai_model = "qwen3:8b"
            elif mode == "Hybrid":
                role.autonomy_pct = 60
                role.approval_required = True
                role.ai_model = "llama3"
            else:
                role.autonomy_pct = 0
                role.approval_required = False
                role.ai_model = "None"
                
    db.commit()
    
    # Append execution event log
    event = ExecutionEvent(
        event_type="Deployment Complete",
        details=f"SaaS workspace dynamically deployed the '{template.name}' AI Agent Marketplace template."
    )
    db.add(event)
    db.commit()
    
    return {"detail": f"Successfully deployed {template.name} template configurations globally."}

# D. Enterprise Memory Search Router
@app.get("/api/memory/search")
def search_enterprise_memory(q: str, db: Session = Depends(get_db)):
    query = q.lower()
    results = []
    
    # Filter decisions, tasks, and meetings matching the search query
    decisions = db.query(DecisionRecord).all()
    for d in decisions:
        if query in d.decision.lower() or query in d.reason.lower():
            results.append({
                "type": "Decision",
                "title": d.decision,
                "detail": f"Owner: {d.owner} | Reason: {d.reason}",
                "ai_summary": d.ai_summary
            })
            
    tasks = db.query(TaskItem).all()
    for t in tasks:
        if query in t.title.lower() or query in t.content.lower():
            results.append({
                "type": t.type,
                "title": t.title,
                "detail": f"Assigned: {t.assigned_role} | Status: {t.status}",
                "ai_summary": "PRD requirements parsed and verified by Product Owner Agent."
            })
            
    meetings = db.query(MeetingNote).all()
    for m in meetings:
        if query in m.title.lower() or query in m.transcript.lower() or query in m.summary.lower():
            results.append({
                "type": "Meeting",
                "title": m.title,
                "detail": m.summary[:150] + "...",
                "ai_summary": "Derived requirements and action items verified."
            })
            
    # Mock fallback if empty results to provide good UX
    if len(results) == 0:
        results.append({
            "type": "Archive",
            "title": f"Archived documentation for query '{q}'",
            "detail": "No explicit DB match found. Vector database query fell back to cold-archive storage.",
            "ai_summary": "AI Suggestion: Refine search terms to include specific symbols or roles (e.g. SQLite, Deploy, QA)."
        })
        
    return results

# --- ICDF Collaborative Board Canvas Endpoints ---

@app.get("/api/boards", response_model=List[BoardOut])
def list_boards(db: Session = Depends(get_db)):
    return db.query(Board).order_by(Board.id.desc()).all()

@app.post("/api/boards", response_model=BoardOut)
def create_board(payload: BoardCreate, db: Session = Depends(get_db)):
    exists = db.query(Board).filter(Board.name == payload.name).first()
    if exists:
        return exists
    
    new_board = Board(
        name=payload.name,
        template=payload.template
    )
    db.add(new_board)
    db.commit()
    db.refresh(new_board)
    
    # Pre-populate some dummy stickies based on the template
    if payload.template == "Brainstorm Board":
        dummy_notes = [
            BoardNote(board_id=new_board.id, note_id="obj-1", type="sticky", x=150.0, y=80.0, width=160.0, height=120.0, color="bg-cyan-500/10 border-cyan-500/30 text-cyan-400", text="Implement OAuth SSO redirection gateway", sticky_type="Requirement", votes=4, card_details="{}"),
            BoardNote(board_id=new_board.id, note_id="obj-2", type="sticky", x=480.0, y=90.0, width=160.0, height=120.0, color="bg-rose-500/10 border-rose-500/30 text-rose-400", text="SQLite database locking under heavy load", sticky_type="Risk", votes=6, card_details="{}")
        ]
        db.add_all(dummy_notes)
        db.commit()
    elif payload.template == "User Story Map":
        dummy_notes = [
            BoardNote(board_id=new_board.id, note_id="obj-10", type="card", x=100.0, y=80.0, width=180.0, height=140.0, color="border-secondary/40 bg-secondary/5 text-white", text="Epic-1: Tenant Auth Isolation", card_details='{"type": "Epic", "owner": "Stephen Strange", "priority": "High", "status": "Backlog", "estimate": "13 Pts", "tags": ["Security"], "attachments": []}'),
            BoardNote(board_id=new_board.id, note_id="obj-11", type="card", x=340.0, y=80.0, width=180.0, height=140.0, color="border-secondary/40 bg-secondary/5 text-white", text="Story-224: Token local check middleware", card_details='{"type": "Story", "owner": "Peter Parker", "priority": "High", "status": "In Progress", "estimate": "5 Pts", "tags": ["SSO"], "attachments": []}')
        ]
        db.add_all(dummy_notes)
        db.commit()
        
    return new_board

@app.get("/api/boards/{board_id}")
def get_board_details(board_id: int, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
        
    notes = db.query(BoardNote).filter(BoardNote.board_id == board_id).all()
    connections = db.query(BoardConnection).filter(BoardConnection.board_id == board_id).all()
    comments = db.query(BoardComment).filter(BoardComment.board_id == board_id).all()
    snapshots = db.query(BoardSnapshot).filter(BoardSnapshot.board_id == board_id).all()
    
    return {
        "board": board,
        "notes": notes,
        "connections": connections,
        "comments": comments,
        "snapshots": snapshots
    }

@app.post("/api/boards/{board_id}/sync")
def sync_board_elements(board_id: int, payload: BoardSyncPayload, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
        
    db.query(BoardNote).filter(BoardNote.board_id == board_id).delete()
    db.query(BoardConnection).filter(BoardConnection.board_id == board_id).delete()
    db.query(BoardComment).filter(BoardComment.board_id == board_id).delete()
    db.query(BoardSnapshot).filter(BoardSnapshot.board_id == board_id).delete()
    db.commit()
    
    for n in payload.notes:
        db_note = BoardNote(
            board_id=board_id,
            note_id=n.note_id,
            type=n.type,
            x=n.x,
            y=n.y,
            width=n.width,
            height=n.height,
            color=n.color,
            text=n.text,
            sticky_type=n.sticky_type,
            votes=n.votes,
            shape_type=n.shape_type,
            card_details=n.card_details
        )
        db.add(db_note)
        
    for c in payload.connections:
        db_conn = BoardConnection(
            board_id=board_id,
            connection_id=c.connection_id,
            from_note_id=c.from_note_id,
            to_note_id=c.to_note_id,
            type=c.type
        )
        db.add(db_conn)
        
    for m in payload.comments:
        db_comm = BoardComment(
            board_id=board_id,
            note_id=m.note_id,
            comment_id=m.comment_id,
            author=m.author,
            role=m.role,
            text=m.text,
            timestamp=m.timestamp,
            parent_comment_id=m.parent_comment_id,
            resolved=m.resolved
        )
        db.add(db_comm)

    if payload.snapshots:
        for s in payload.snapshots:
            db_snap = BoardSnapshot(
                board_id=board_id,
                snapshot_id=s.snapshot_id,
                name=s.name,
                timestamp=s.timestamp,
                objects_data=s.objects_data,
                connections_data=s.connections_data
            )
            db.add(db_snap)
        
    db.commit()
    return {"status": "success", "synchronized_elements_count": len(payload.notes) + len(payload.connections)}

# --- ICDF Canvas 4.0 Advanced Features Endpoints ---

@app.post("/api/boards/{board_id}/review", response_model=BoardReviewOut)
def review_board_canvas(board_id: int, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    
    notes = db.query(BoardNote).filter(BoardNote.board_id == board_id).all()
    notes_count = len(notes)
    
    # Generate contextual role reviews
    if board.template == "Customer Journey Mapping":
        ba_review = "User flows look comprehensive. Need to map trace parameters for the Signup stage to verify dropoff rates."
        pm_review = "Excellent focus on pain points. Let's make sure the Retention stage ideas are prioritized in the roadmap."
        arch_review = "Signup flows require integration with security tokens. Need to verify latency metrics of auth service."
        qa_review = "Test plans needed for Usage stage features. Need to ensure edge cases for first-time onboarding are simulated."
        exec_review = "Signup optimization will improve conversion rates by 8%. High strategic value. Approve for execution."
    elif board.template == "Architecture Design":
        ba_review = "Need to extract schema parameters and verify data retention policies map to GDPR standards."
        pm_review = "Looks technically sound. Let's confirm how system dependencies impact delivery timeline."
        arch_review = "Database replica layouts are correct. Recommend caching session profiles using Redis to prevent DB lock risks."
        qa_review = "Stress tests needed for API connection layers. Verify fallback mechanisms if Redis node dies."
        exec_review = "Modernizing architecture yields long-term ROI. Low risk. Highly recommended."
    else:
        ba_review = f"Requirements on the board are partially detailed. Missing explicit acceptance criteria for {notes_count} items."
        pm_review = f"The board has {notes_count} items mapping core features. Ready to compile to task backlog."
        arch_review = f"Systems connections are mapped. Let's verify service boundaries before execution."
        qa_review = "Ready to generate test suites from stories. 3 core risks need validation plans."
        exec_review = "Board demonstrates clear ROI. Estimated savings: $15,000. Recommend executing."

    return BoardReviewOut(
        ba=ba_review,
        pm=pm_review,
        architect=arch_review,
        qa=qa_review,
        executive=exec_review
    )

@app.post("/api/boards/{board_id}/execute", response_model=BoardExecutionResult)
def execute_board_canvas(board_id: int, db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
    
    notes = db.query(BoardNote).filter(BoardNote.board_id == board_id).all()
    
    tasks_created = 0
    approvals_created = 0
    prd_id = None
    
    # 1. Create a master PRD TaskItem
    prd_title = f"PRD: Backlog generated from '{board.name}' ({board.template})"
    prd_content = "### Backlog Specification Generated from Collaborative Canvas\n\n"
    prd_content += f"* **Board Name**: {board.name}\n"
    prd_content += f"* **Template Used**: {board.template}\n"
    prd_content += f"* **Compilation Timestamp**: {datetime.datetime.utcnow().isoformat()}\n\n"
    prd_content += "#### Extracted Elements:\n"
    
    for note in notes:
        prd_content += f"- **[{note.type.upper()}]** {note.text}"
        if note.sticky_type:
            prd_content += f" (Type: {note.sticky_type})"
        prd_content += "\n"
        
        # Create TaskItems for Epics, Stories, and Requirements
        if note.type == "card" or (note.type == "sticky" and note.sticky_type in ["Epic", "Story", "Requirement", "Task"]):
            task_type = "User Story" if note.sticky_type == "Story" else note.sticky_type or "Task"
            if note.type == "card":
                task_type = "User Story"
                
            new_task = TaskItem(
                title=note.text[:80],
                type=task_type,
                content=f"Drafted automatically from board '{board.name}' note '{note.note_id}'\n\nDetails: {note.text}",
                status="Backlog",
                priority="High" if note.votes and note.votes > 3 else "Medium",
                assigned_role="Developer" if task_type == "Task" else "Product Manager"
            )
            db.add(new_task)
            db.commit()
            db.refresh(new_task)
            tasks_created += 1
            
            # Create ApprovalRequests for high priority items
            if note.votes and note.votes > 3:
                approval = ApprovalRequest(
                    item_id=new_task.id,
                    item_type=task_type,
                    item_title=new_task.title,
                    chain_step="PM",
                    status="Pending",
                    ai_summary=f"AI Agent recommends approval. Extracted from board canvas with high vote count ({note.votes} votes)."
                )
                db.add(approval)
                db.commit()
                approvals_created += 1

    # Save the master PRD task
    master_prd = TaskItem(
        title=prd_title,
        type="PRD",
        content=prd_content,
        status="Backlog",
        priority="High",
        assigned_role="Product Manager"
    )
    db.add(master_prd)
    db.commit()
    db.refresh(master_prd)
    prd_id = master_prd.id
    tasks_created += 1
    
    # 2. Append execution event log
    event = ExecutionEvent(
        event_type="PRD Generated",
        details=f"Collaborative Board '{board.name}' executed. Compiled master PRD (ID {prd_id}) and {tasks_created - 1} backlog stories."
    )
    db.add(event)
    db.commit()
    
    # 3. Create mock Release Pipeline if this is a Release template
    if "Release" in board.template:
        pipeline = ReleasePipeline(
            name=f"Release {board.name[:30]}",
            version="v1.0.0-rc1",
            status="Deploying",
            readiness_score=85,
            quality_gate="Passed",
            compliance_gate="Passed",
            risk_gate="Passed",
            rollback_status="Inactive"
        )
        db.add(pipeline)
        db.commit()
        
    # 4. Update team velocity and workforce metrics to show real impact
    role = db.query(WorkforceRole).filter(WorkforceRole.name == "Product Manager").first()
    if role:
        role.cost_savings += 800.00
        db.commit()

    return BoardExecutionResult(
        status="success",
        tasks_created=tasks_created,
        approvals_created=approvals_created,
        events_created=1,
        prd_id=prd_id
    )

@app.post("/api/boards/voice-parse")
def voice_parse_command(payload: VoiceParseRequest):
    text = payload.text
    if "otp" in text.lower() or "auth" in text.lower():
        concept = "OTP Authentication"
        desc = "As a user, I want to receive an OTP code so that I can securely log in."
    else:
        concept = text.strip() if text.strip() else "User Authenticator"
        desc = f"As a user, I want to use {concept} to access my workspace features."

    return {
        "concept": concept,
        "elements": [
            {
                "id": "voice-1",
                "type": "sticky",
                "sticky_type": "Feature",
                "x": 200,
                "y": 150,
                "width": 160,
                "height": 110,
                "color": "bg-blue-500/10 border-blue-500/30 text-blue-400",
                "text": f"Feature: Secure {concept} workflow",
                "votes": 1
            },
            {
                "id": "voice-2",
                "type": "card",
                "card_details": {
                    "type": "Story",
                    "owner": "Bruce Banner",
                    "priority": "High",
                    "status": "Backlog",
                    "estimate": "5 Pts",
                    "tags": ["Voice-Import"],
                    "attachments": []
                },
                "x": 450,
                "y": 150,
                "width": 180,
                "height": 140,
                "color": "border-secondary/40 bg-secondary/5 text-white",
                "text": desc,
                "votes": 1
            },
            {
                "id": "voice-3",
                "type": "sticky",
                "sticky_type": "Task",
                "x": 450,
                "y": 360,
                "width": 160,
                "height": 110,
                "color": "bg-teal-500/10 border-teal-500/30 text-teal-400",
                "text": f"Task: Write API routing for {concept}",
                "votes": 1
            },
            {
                "id": "voice-4",
                "type": "sticky",
                "sticky_type": "Requirement",
                "x": 200,
                "y": 360,
                "width": 160,
                "height": 110,
                "color": "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
                "text": "Requirement: Verification must be complete within 60s.",
                "votes": 1
            }
        ],
        "connections": [
            {"id": "v-conn-1", "fromId": "voice-1", "toId": "voice-2", "type": "Depends On"},
            {"id": "v-conn-2", "fromId": "voice-2", "toId": "voice-3", "type": "Parent"},
            {"id": "v-conn-3", "fromId": "voice-4", "toId": "voice-2", "type": "Blocks"}
        ]
    }

@app.post("/api/boards/upload-transcript")
def upload_transcript_document(payload: TranscriptUploadRequest):
    return {
        "title": payload.title,
        "elements": [
            {
                "id": "t-1",
                "type": "sticky",
                "sticky_type": "Requirement",
                "x": 120,
                "y": 120,
                "width": 160,
                "height": 110,
                "color": "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
                "text": "Req: Encrypted tokens must reside in localized secure session cookies.",
                "votes": 3
            },
            {
                "id": "t-2",
                "type": "sticky",
                "sticky_type": "Risk",
                "x": 360,
                "y": 120,
                "width": 160,
                "height": 110,
                "color": "bg-rose-500/10 border-rose-500/30 text-rose-400",
                "text": "Risk: Token replay hijack if session expires before manual logout.",
                "votes": 5
            },
            {
                "id": "t-3",
                "type": "sticky",
                "sticky_type": "Decision",
                "x": 600,
                "y": 120,
                "width": 160,
                "height": 110,
                "color": "bg-amber-500/10 border-amber-500/30 text-amber-400",
                "text": "Decision: Use short-lived JWT tokens (15m duration) rotated automatically.",
                "votes": 4
            },
            {
                "id": "t-4",
                "type": "card",
                "card_details": {
                    "type": "Story",
                    "owner": "Natasha Romanoff",
                    "priority": "High",
                    "status": "Backlog",
                    "estimate": "8 Pts",
                    "tags": ["Meeting-Import"],
                    "attachments": []
                },
                "x": 360,
                "y": 320,
                "width": 180,
                "height": 140,
                "color": "border-secondary/40 bg-secondary/5 text-white",
                "text": "User Story: Rotate JWT token automatically on user route transitions.",
                "votes": 2
            }
        ],
        "connections": [
            {"id": "t-conn-1", "fromId": "t-1", "toId": "t-4", "type": "Depends On"},
            {"id": "t-conn-2", "fromId": "t-2", "toId": "t-4", "type": "Blocks"},
            {"id": "t-conn-3", "fromId": "t-3", "toId": "t-4", "type": "References"}
        ]
    }
