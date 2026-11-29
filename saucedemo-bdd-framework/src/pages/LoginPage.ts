import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  protected readonly path = '/';

  private readonly usernameInput = this.byTestId('username');
  private readonly passwordInput = this.byTestId('password');
  private readonly loginButton = this.byTestId('login-button');
  readonly errorMessage = this.byTestId('error');

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
