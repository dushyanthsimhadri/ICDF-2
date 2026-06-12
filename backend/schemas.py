from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class WorkforceRoleBase(BaseModel):
    name: str
    mode: str
    autonomy_pct: int
    approval_required: bool
    ai_model: str
    escalation_rules: str
    status: str
    efficiency: float
    cost_savings: float

class WorkforceRoleUpdate(BaseModel):
    mode: Optional[str] = None
    autonomy_pct: Optional[int] = None
    approval_required: Optional[bool] = None
    ai_model: Optional[str] = None
    escalation_rules: Optional[str] = None
    status: Optional[str] = None
    efficiency: Optional[float] = None
    cost_savings: Optional[float] = None

class WorkforceRoleOut(WorkforceRoleBase):
    id: int
    class Config:
        from_attributes = True

class PortfolioItemBase(BaseModel):
    name: str
    type: str
    status: str
    progress: int
    risk_score: int
    cost: float
    budget: float
    dependencies: str

class PortfolioItemOut(PortfolioItemBase):
    id: int
    class Config:
        from_attributes = True

class TaskItemCreate(BaseModel):
    title: str
    type: str
    content: Optional[str] = ""
    status: Optional[str] = "Backlog"
    priority: Optional[str] = "Medium"
    assigned_role: Optional[str] = "Product Manager"

class TaskItemOut(BaseModel):
    id: int
    title: str
    type: str
    content: str
    status: str
    priority: str
    assigned_role: str
    created_at: datetime
    class Config:
        from_attributes = True

class ApprovalRequestCreate(BaseModel):
    item_id: Optional[int] = None
    item_type: Optional[str] = None
    item_title: str
    chain_step: str
    status: Optional[str] = "Pending"
    ai_summary: Optional[str] = ""
    comments: Optional[str] = ""

class ApprovalRequestUpdate(BaseModel):
    status: str
    comments: Optional[str] = ""

class ApprovalRequestOut(ApprovalRequestCreate):
    id: int
    updated_at: datetime
    class Config:
        from_attributes = True

class MeetingNoteCreate(BaseModel):
    title: str
    transcript: str

class MeetingNoteOut(BaseModel):
    id: int
    title: str
    transcript: str
    summary: str
    decisions: str
    risks: str
    action_items: str
    requirements: str
    created_at: datetime
    class Config:
        from_attributes = True

class AgentMetricOut(BaseModel):
    id: int
    agent_role: str
    status: str
    assigned_work: str
    completion_rate: float
    approval_rate: float
    success_rate: float
    cost_savings: float
    class Config:
        from_attributes = True

class ScenarioCompareRequest(BaseModel):
    scenario_a: dict
    scenario_b: dict
    scenario_c: dict

class CustomAgentCreate(BaseModel):
    name: str
    designation: str
    department: str
    skills: str
    tools: str
    memory: Optional[str] = "Short-term Window"
    knowledge_base: Optional[str] = ""
    approval_workflow: Optional[str] = "Manager Review"
    autonomy_pct: Optional[int] = 50
    execution_limits: Optional[str] = "$100/day"
    model_selection: str

class CustomAgentOut(CustomAgentCreate):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class ReleasePipelineUpdate(BaseModel):
    status: Optional[str] = None
    readiness_score: Optional[int] = None
    quality_gate: Optional[str] = None
    compliance_gate: Optional[str] = None
    risk_gate: Optional[str] = None
    rollback_status: Optional[str] = None

class ReleasePipelineOut(BaseModel):
    id: int
    name: str
    version: str
    status: str
    readiness_score: int
    quality_gate: str
    compliance_gate: str
    risk_gate: str
    rollback_status: str
    class Config:
        from_attributes = True

class GovernanceViolationOut(BaseModel):
    id: int
    rule_name: str
    category: str
    severity: str
    status: str
    details: str
    created_at: datetime
    class Config:
        from_attributes = True

# --- ICDF 4.0 New Schemas ---

class DecisionRecordCreate(BaseModel):
    decision: str
    owner: str
    impact: str
    reason: str
    ai_summary: Optional[str] = ""

class DecisionRecordOut(DecisionRecordCreate):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class ExecutionEventCreate(BaseModel):
    event_type: str
    details: str

class ExecutionEventOut(ExecutionEventCreate):
    id: int
    timestamp: datetime
    class Config:
        from_attributes = True

class MarketplaceTemplateOut(BaseModel):
    id: int
    name: str
    description: str
    roles_mix: str # JSON string of role mode configurations
    cost_ratio: float
    class Config:
        from_attributes = True

class BoardNoteBase(BaseModel):
    note_id: str
    type: str
    x: float
    y: float
    width: float
    height: float
    color: str
    text: str
    sticky_type: Optional[str] = None
    votes: Optional[int] = 0
    shape_type: Optional[str] = None
    card_details: Optional[str] = "{}"

class BoardNoteCreate(BoardNoteBase):
    pass

class BoardNoteOut(BoardNoteBase):
    id: int
    board_id: int
    class Config:
        from_attributes = True

class BoardCommentBase(BaseModel):
    note_id: str
    comment_id: str
    author: str
    role: str
    text: str
    timestamp: str
    parent_comment_id: Optional[str] = None
    resolved: Optional[bool] = False

class BoardCommentCreate(BoardCommentBase):
    pass

class BoardCommentOut(BoardCommentBase):
    id: int
    board_id: int
    class Config:
        from_attributes = True

class BoardConnectionBase(BaseModel):
    connection_id: str
    from_note_id: str
    to_note_id: str
    type: str

class BoardConnectionCreate(BoardConnectionBase):
    pass

class BoardConnectionOut(BoardConnectionBase):
    id: int
    board_id: int
    class Config:
        from_attributes = True

class BoardSnapshotBase(BaseModel):
    snapshot_id: str
    name: str
    timestamp: str
    objects_data: str
    connections_data: str

class BoardSnapshotCreate(BoardSnapshotBase):
    pass

class BoardSnapshotOut(BoardSnapshotBase):
    id: int
    board_id: int
    class Config:
        from_attributes = True

class BoardCreate(BaseModel):
    name: str
    template: Optional[str] = "Brainstorm Board"

class BoardOut(BaseModel):
    id: int
    name: str
    template: str
    created_at: datetime
    class Config:
        from_attributes = True

class BoardSyncPayload(BaseModel):
    notes: List[BoardNoteCreate]
    connections: List[BoardConnectionCreate]
    comments: List[BoardCommentCreate]
    snapshots: Optional[List[BoardSnapshotCreate]] = []

class VoiceParseRequest(BaseModel):
    text: str

class TranscriptUploadRequest(BaseModel):
    title: str
    transcript: str

class BoardReviewOut(BaseModel):
    ba: str
    pm: str
    architect: str
    qa: str
    executive: str

class BoardExecutionResult(BaseModel):
    status: str
    tasks_created: int
    approvals_created: int
    events_created: int
    prd_id: Optional[int] = None
