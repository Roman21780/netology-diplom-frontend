<template>
  <main class="login">
    <h1 class="login__title">
      Облачное хранилище
    </h1>
    <p class="login__subtitle">
      Введите свою почту и пароль, чтобы начать
      работу в облачном хранилище
    </p>

    <form class="login__form"
          @submit.prevent>
      <e-input v-model="form.email"
               :errors="formErrors.email"
               placeholder="Введите вашу почту"
               size="large"
               type="email"
               @blur="validateForm('email')" />
      <e-input v-model="form.password"
               :errors="formErrors.password"
               placeholder="Введите ваш пароль (минимум 6 символов)"
               size="large"
               type="password"
               @blur="validateForm('password')" />

      <e-button :disabled="formHasLocalError || isLoading"
                class="form__submit"
                size="large"
                @click="submitForm">
        {{ isLoading ? 'Загрузка...' : 'Войти' }}
      </e-button>
    </form>
  </main>
</template>

<script lang="ts">
import {computed, defineComponent, reactive, ref} from 'vue';
import EInput from '@/components/elements/EInput.vue';
import EButton from "@/components/elements/EButton.vue";
import {useStore} from "vuex";
import {useRouter} from 'vue-router';

export default defineComponent({
  name: 'LoginComponent',
  components: {
    EInput,
    EButton
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    const isLoading = ref(false);

    const form = reactive({
      email: '',
      password: ''
    });

    const formErrors = reactive({
      email: [] as string[],
      password: [] as string[]
    });

    const formHasLocalError = computed(() => {
      return form.email.length === 0 || form.password.length === 0;
    });

    const validateForm = (field: string | null = null): boolean => {
      let isValid = true;

      if (!field || field === 'email') {
        if (form.email.length === 0) {
          formErrors.email = ['Необходимо ввести почту'];
          isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(form.email)) {
          formErrors.email = ['Введите корректный email'];
          isValid = false;
        } else {
          formErrors.email = [];
        }
      }

      if (!field || field === 'password') {
        if (form.password.length === 0) {
          formErrors.password = ['Необходимо ввести пароль'];
          isValid = false;
        } else if (form.password.length < 3) {
          formErrors.password = ['Пароль должен быть не менее 3 символов'];
          isValid = false;
        } else {
          formErrors.password = [];
        }
      }

      return isValid;
    };

    const submitForm = async () => {
      if (!validateForm()) return;

      isLoading.value = true;
      formErrors.email = [];
      formErrors.password = [];

      try {
        await store.dispatch('login', {
          email: form.email,
          password: form.password
        });

        // Успешный вход
        router.push({ name: 'Home' });

      } catch (error: any) {
        // Обработка ошибок
        if (error.response?.status === 401) {
          // Предлагаем зарегистрироваться
          if (confirm('Пользователь не найден. Хотите зарегистрироваться?')) {
            await registerUser();
          }
        } else {
          formErrors.email = [error.response?.data?.message || 'Ошибка авторизации'];
        }
      } finally {
        isLoading.value = false;
      }
    };

    const registerUser = async () => {
      try {
        // Сначала регистрируем
        await store.dispatch('register', {
          email: form.email,
          password: form.password
        });

        // Затем логинимся
        await store.dispatch('login', {
          email: form.email,
          password: form.password
        });

        router.push({ name: 'Home' });

      } catch (error: any) {
        formErrors.email = [error.response?.data?.message || 'Ошибка регистрации'];
      }
    };

    return {
      form,
      formErrors,
      formHasLocalError,
      isLoading,
      validateForm,
      submitForm
    };
  },
});
</script>

<style lang="scss" scoped>
.login {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;

  &__title {
    margin-bottom: 30px;
    font-size: 48px;
    text-align: center;
  }

  &__subtitle {
    margin-bottom: 40px;
    max-width: 400px;
    font-size: 18px;
    font-weight: 300;
    text-align: center;
    line-height: 1.5;
  }

  &__form {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-width: 400px;

    .form {
      &__submit {
        margin-top: 30px;
        min-width: 150px;
      }
    }
  }
}

.e-input + .e-input {
  margin-top: 20px;
}

@media (max-width: 768px) {
  .login {
    &__title {
      font-size: 36px;
      margin-bottom: 20px;
    }

    &__subtitle {
      font-size: 16px;
      margin-bottom: 30px;
    }
  }
}
</style>