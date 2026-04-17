"""Analytics router – Resume analysis and skill extraction using Gemini AI."""

import logging
from typing import List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.services.gemini_service import extract_resume_skills

logger = logging.getLogger(__name__)

router = APIRouter()


class ResumeAnalysisRequest(BaseModel):
    """Request model for resume analysis."""
    resume_text: str = Field(..., description="The full text content of the resume to analyze")


class ResumeAnalysisResponse(BaseModel):
    """Response model for resume analysis."""
    skills: List[str] = Field(..., description="List of extracted technical skills")


@router.post("/analyze-resume", response_model=ResumeAnalysisResponse)
async def analyze_resume(request: ResumeAnalysisRequest) -> ResumeAnalysisResponse:
    """
    Extract technical skills from resume text using Gemini AI.

    This endpoint analyzes the provided resume text and extracts technical skills
    including programming languages, frameworks, tools, and technologies.
    """
    try:
        if not request.resume_text or not request.resume_text.strip():
            raise HTTPException(status_code=400, detail="Resume text cannot be empty")

        skills = await extract_resume_skills(request.resume_text.strip())

        logger.info("Successfully analyzed resume and extracted %d skills", len(skills))
        return ResumeAnalysisResponse(skills=skills)

    except Exception as exc:
        logger.error("Resume analysis failed: %s", exc)
        raise HTTPException(status_code=500, detail="Failed to analyze resume")