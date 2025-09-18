from fastapi import APIRouter,Depends
from browser_use import AgentHistoryList

from agent import MyAgent, get_agent

router = APIRouter()

@router.get('/')
async def health():
    return {
        "message": "Welcome to browser Agent"
    }

@router.get('/run-task')
async def run_task(task: str, agent: MyAgent = Depends(get_agent)):
    response: AgentHistoryList = await agent.ainvoke()
    if response.is_done():
        result = response.last_action()
        return result["done"]["text"]
    else:
        return "Error in Agent"