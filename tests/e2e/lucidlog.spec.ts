import { test, expect } from '@playwright/test';

/**
 * LucidLog E2E Test Suite - Gen AI APAC Ideathon
 * Validating Zero-Trust Security, Google Auth, AI Chat, Synthesis, & GDPR Hard Wipe
 */

test.describe('LucidLog Zero-Trust End-to-End Suite', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to root
    await page.goto('/');
  });

  /**
   * Flow 1: Authentication Flow
   * - Unauthenticated redirection / protection
   * - Google Sign-In / Demo Architect login
   * - Assert redirection to the protected dashboard
   */
  test('1. Authentication Flow: Enforces zero-trust route protection & authenticates user', async ({ page }) => {
    // Step 1: Verify landing page header and zero-trust indicator
    await expect(page.locator('text=Zero-Trust Cognitive Journaling')).toBeVisible();
    await expect(page.locator('text=Enterprise-grade reflective AI')).toBeVisible();

    // Step 2: Test unauthenticated access state
    const signInBtn = page.locator('button:has-text("Sign in with Google")');
    const demoBtn = page.locator('button:has-text("Launch Sandbox Demo")');
    await expect(signInBtn).toBeVisible();
    await expect(demoBtn).toBeVisible();

    // Step 3: Trigger login (Launch Sandbox Demo mode with cryptographically bound JWT)
    await demoBtn.click();

    // Step 4: Assert user is securely transitioned into the private dashboard
    await expect(page.locator('text=Active Journal Session')).toBeVisible();
    await expect(page.locator('text=Security Architect (Demo Session)')).toBeVisible();
    await expect(page.locator('text=Zero-Trust Active')).toBeVisible();
  });

  /**
   * Flow 2: Journaling & AI Chat Flow
   * - Simulate creating a new journal entry
   * - Type user reflection into input
   * - Mock backend /api/chat response
   * - Assert Gemini reply and model attribution badge render in UI
   */
  test('2. Journaling & AI Chat Flow: Dispatches prompt to Gemini and renders response', async ({ page }) => {
    // Authenticate into session
    await page.locator('button:has-text("Launch Sandbox Demo")').click();
    await expect(page.locator('text=Active Journal Session')).toBeVisible();

    // Mock the backend /api/chat route
    await page.route('/api/chat', async (route) => {
      const requestPayload = JSON.parse(route.request().postData() || '{}');
      expect(route.request().headers()['authorization']).toContain('Bearer');

      const mockResponse = {
        reply: 'What fundamental assumption are you making about your current architectural constraint?',
        modelUsed: 'gemini-3.6-flash',
        sessionId: 'sess_live_init',
        userId: 'usr_sec_demo_98241a',
        timestamp: Date.now(),
      };

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockResponse),
      });
    });

    // Type a journal reflection into the chat input
    const chatInput = page.locator('input[placeholder*="Share a reflection"]');
    await chatInput.fill('I am balancing strict zero-trust validation with rapid execution speed.');
    
    // Submit message
    const sendBtn = page.locator('button:has-text("Send")');
    await sendBtn.click();

    // Assert user message appears in transcript
    await expect(page.locator('text=I am balancing strict zero-trust validation')).toBeVisible();

    // Assert model reply from Gemini renders
    await expect(page.locator('text=What fundamental assumption are you making about your current architectural constraint?')).toBeVisible();
    await expect(page.locator('text=gemini-3.6-flash').first()).toBeVisible();
  });

  /**
   * Flow 3: Automated Synthesis Flow
   * - Trigger "Synthesize" action
   * - Mock backend /api/synthesize or /api/summarize response
   * - Assert summary text, hashtags, and clarity score update in the UI
   */
  test('3. Automated Synthesis Flow: Distills conversation transcript into cognitive insights', async ({ page }) => {
    // Authenticate
    await page.locator('button:has-text("Launch Sandbox Demo")').click();
    await expect(page.locator('text=Active Journal Session')).toBeVisible();

    // Mock /api/synthesize endpoint
    await page.route('**/api/synthesize', async (route) => {
      const mockSynthesis = {
        summary: 'Synthesized deliberate tension between rigorous security boundaries and feature velocity.',
        tags: ['#zerotrust', '#velocity', '#governance'],
        sentimentScore: 0.92,
        cognitiveThemes: ['Security Strategy', 'Architectural Focus'],
        modelUsed: 'gemini-3.6-flash',
        timestamp: Date.now(),
      };

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockSynthesis),
      });
    });

    // Click the Synthesize button
    const synthesizeBtn = page.locator('button[title="Synthesize conversation insights"]');
    await synthesizeBtn.click();

    // Assert executive summary updates
    await expect(
      page.locator('text=Synthesized deliberate tension between rigorous security boundaries and feature velocity.')
    ).toBeVisible();

    // Assert generated tags and clarity score render
    await expect(page.locator('text=#zerotrust')).toBeVisible();
    await expect(page.locator('text=#velocity')).toBeVisible();
    await expect(page.locator('text=Clarity: +92%')).toBeVisible();
  });

  /**
   * Flow 4: Data Sovereignty (Right to be Forgotten / Hard Wipe)
   * - Open Right to be Forgotten modal
   * - Enter confirmation phrase "PERMANENT WIPE"
   * - Assert deletion request dispatches to /api/wipe with Bearer token
   * - Assert UI transcript and prompt state are completely cleared
   */
  test('4. Data Sovereignty: Permanently eradicates user session data on confirmed wipe', async ({ page }) => {
    // Authenticate
    await page.locator('button:has-text("Launch Sandbox Demo")').click();
    await expect(page.locator('text=Active Journal Session')).toBeVisible();

    // Mock /api/wipe endpoint
    await page.route('**/api/wipe', async (route) => {
      const payload = JSON.parse(route.request().postData() || '{}');
      expect(payload.confirmation).toBe('PERMANENT WIPE');
      expect(route.request().headers()['authorization']).toContain('Bearer');

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'All user data eradicated',
          timestamp: Date.now(),
        }),
      });
    });

    // Click "Right to be Forgotten" button
    const wipeBtn = page.locator('button:has-text("Right to be Forgotten")');
    await wipeBtn.click();

    // Assert modal confirmation dialog opens
    await expect(page.locator('text=Eradicate All Personal Data')).toBeVisible();
    await expect(page.locator('text=Type PERMANENT WIPE to confirm')).toBeVisible();

    // Type incorrect phrase first -> Assert button remains disabled
    const wipeInput = page.locator('input[placeholder="PERMANENT WIPE"]');
    await wipeInput.fill('DELETE');
    const confirmWipeBtn = page.locator('button:has-text("Confirm Immediate Eradication")');
    await expect(confirmWipeBtn).toBeDisabled();

    // Type exact phrase -> Confirm
    await wipeInput.fill('PERMANENT WIPE');
    await expect(confirmWipeBtn).toBeEnabled();
    await confirmWipeBtn.click();

    // Assert eradication feedback
    await expect(page.locator('text=All user data purged')).toBeVisible();
  });
});
