import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AuthService } from '../../services/auth.service';
import { of } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    const spy = jasmine.createSpyObj('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [
        LoginComponent,
        ReactiveFormsModule,
        RouterTestingModule,
        BrowserAnimationsModule
      ],
      providers: [
        { provide: AuthService, useValue: spy }
      ]
    }).compileComponents();

    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('должен создавать компонент', () => {
    expect(component).toBeTruthy();
  });

  it('должен иметь невалидную форму при пустых полях', () => {
    expect(component.loginForm.valid).toBeFalse();
  });

  it('должен иметь валидную форму при корректных данных', () => {
    component.loginForm.controls['email'].setValue('test@test.com');
    component.loginForm.controls['password'].setValue('test123');
    expect(component.loginForm.valid).toBeTrue();
  });

  it('должен показывать ошибку при невалидном email', () => {
    const emailControl = component.loginForm.controls['email'];
    emailControl.setValue('invalid-email');
    expect(emailControl.valid).toBeFalse();
    expect(emailControl.errors?.['email']).toBeTruthy();
  });

  it('должен вызывать authService.login при отправке формы', () => {
    authServiceSpy.login.and.returnValue(of(true));
    
    component.loginForm.controls['email'].setValue('admin@test.com');
    component.loginForm.controls['password'].setValue('test123');
    
    component.onSubmit();
    
    expect(authServiceSpy.login).toHaveBeenCalledWith('admin@test.com', 'test123');
  });

  it('должен показывать ошибку при неудачной авторизации', () => {
    authServiceSpy.login.and.returnValue(of(false));
    
    component.loginForm.controls['email'].setValue('wrong@test.com');
    component.loginForm.controls['password'].setValue('wrong');
    
    component.onSubmit();
    
    expect(component.errorMessage).toBe('Неверный email или пароль');
  });
});