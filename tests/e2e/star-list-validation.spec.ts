import { expect, FIXTURE_URL, offlineTest as test, waitForSimulation } from './fixtures'

const PATHS = ['/dashboard', '/1962257451?tab=stars', '/feed', '/stars/1962257451/lists/1', '/wrong-nebula/forma']

for (const path of PATHS) {
  test(`星标列表原生校验跨执行世界翻译及恢复：${path}`, async ({ page, extension }) => {
    await extension.setSettings({ language: 'zh-CN', updateCheck: false })
    await page.goto(FIXTURE_URL.repo)
    await waitForSimulation(page)

    for (const mode of ['Create list', 'Edit list']) {
      await page.evaluate(
        ({ path, mode }) => {
          history.pushState({}, '', path)
          const dialog = document.createElement('dialog')
          dialog.open = true
          dialog.className = 'Overlay js-follow-list'
          const title = document.createElement('h2')
          title.textContent = mode
          const form = document.createElement('form')
          form.className = 'js-user-list-form'
          form.innerHTML =
            '<auto-check src="/stars/1962257451/list-check?attr=name" required>' +
            '<input id="user_list_name" name="user_list[name]" value="sample" required></auto-check>' +
            '<p class="js-user-list-error" hidden></p>'
          dialog.append(title, form)
          document.querySelector('main')!.replaceChildren(dialog)
          document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
        },
        { path, mode }
      )

      const input = page.locator('#user_list_name')
      const message = (): Promise<string> => input.evaluate((input: HTMLInputElement) => input.validationMessage)
      const validate = async (phase: 'start' | 'error', message: string): Promise<void> => {
        await page.evaluate(
          ({ phase, message }) => {
            // GitHub uses an Event subclass, not a native CustomEvent: its custom
            // properties are visible only in MAIN, where this callback executes.
            class AutoCheckValidationEvent extends Event {
              constructor(public message: string) {
                super('auto-check-' + phase, { bubbles: true })
              }
              get detail(): this {
                return this
              }
              setValidity = (message: string): void => {
                this.message = message
              }
            }
            const input = document.querySelector<HTMLInputElement>('#user_list_name')!
            const event = new AutoCheckValidationEvent(message)
            input.dispatchEvent(event)
            // auto-check-element writes event.message after dispatchEvent returns.
            input.setCustomValidity(event.message)
          },
          { phase, message }
        )
      }

      await validate('start', 'Verifying…')
      await expect.poll(message).toBe('验证中…')
      await validate('start', 'Verifying...')
      await expect.poll(message).toBe('验证中...')
      await validate('error', 'Validation failed')
      await expect.poll(message).toBe('验证失败')

      await extension.setSettings({ language: 'zh-TW', updateCheck: false })
      await expect.poll(message).toBe('驗證失敗')
      await validate('start', 'Verifying...')
      await expect.poll(message).toBe('驗證中...')
      await validate('error', 'Validation failed')
      await expect.poll(message).toBe('驗證失敗')

      await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
      await expect.poll(message).toBe('Validation failed')
      await validate('start', 'Verifying…')
      await expect.poll(message).toBe('Verifying…')

      await extension.setSettings({ language: 'zh-CN', updateCheck: false })
      await validate('error', 'Custom server error')
      await expect.poll(message).toBe('Custom server error')
      await validate('error', '')
      await expect.poll(message).toBe('')
    }
  })
}
