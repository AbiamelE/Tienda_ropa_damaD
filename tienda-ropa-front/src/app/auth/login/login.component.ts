import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  show = false;                 
  loading = false;
  error = '';
  
  form = this.fb.group({
    idUsuario: [null as number | null, [Validators.required]],
    password: ['', [Validators.required]]
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}
  togglePwd(){ this.show = !this.show; }

  async submit() {
    this.error = '';
    if (this.form.invalid) return;
    this.loading = true;
    const { idUsuario, password } = this.form.value as { idUsuario: number; password: string };

    try {
      await this.auth.loginById(Number(idUsuario), password);
      this.router.navigate(['/']);
    } catch (e: any) {
      console.error('Login error:', e);
      this.error = e?.error?.error ?? 'Credenciales inválidas';
    } finally {
      this.loading = false;
    }
  }
}
