import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { UserService } from '../../services/user';
import { Users } from './users';

const user = {
  id: 1, firstName: 'Ana', lastName: 'Test', email: 'ana@example.test',
  roleId: 2, roleName: 'USER', active: true, createdAt: '', updatedAt: ''
};

describe('Users', () => {
  const create = vi.fn();

  function render() {
    TestBed.configureTestingModule({
      imports: [Users],
      providers: [provideRouter([]), {
        provide: UserService,
        useValue: {
          getAll: () => of([user]),
          getRoles: () => of([{ id: 1, name: 'ADMIN' }, { id: 2, name: 'USER' }]),
          create
        }
      }]
    });
    const users = TestBed.createComponent(Users).componentInstance;
    Object.assign(users.form, {
      firstName: 'Iva', lastName: 'Test', email: 'iva@example.test', password: 'dovoljno-duga'
    });
    return users;
  }

  beforeEach(() => create.mockReset());

  it('creates an employee and adds them to the list', () => {
    create.mockReturnValue(of({ ...user, id: 2 }));
    const users = render();
    users.save();
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ email: 'iva@example.test', roleId: 2 }));
    expect(users.users().map(item => item.id)).toEqual([1, 2]);
  });

  it('rejects a short password before sending', () => {
    const users = render();
    users.form.password = 'kratka';
    users.save();
    expect(create).not.toHaveBeenCalled();
    expect(users.error()).toContain('12');
  });

  it('explains a duplicate email', () => {
    create.mockReturnValue(throwError(() => ({ status: 409 })));
    const users = render();
    users.save();
    expect(users.error()).toContain('već postoji');
  });
});
