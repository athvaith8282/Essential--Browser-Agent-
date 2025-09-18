from browser_use import Agent, Browser, ChatGoogle, AgentHistoryList

import os
os.environ["ANONYMIZED_TELEMETRY"] = "false"

import config as cfg 

class MyAgent():
    def __init__(self, task: str):
        self.llm = ChatGoogle(model="gemini-2.5-flash")
        self.browser_my = Browser(
            cdp_url=cfg.CDP_URL,
        )
        self.browser_agent = Agent(
            task= task,
            llm = self.llm,
            browser=self.browser_my,
            flash_mode=cfg.FLASH_MODE
        )
    async def ainvoke(self):
        response = await self.browser_agent.run()
        return response

def get_agent(task: str) -> AgentHistoryList:
    return MyAgent(task=task)