import React, { useEffect } from 'react';
import { Modal, Form, Input } from 'antd';
import { UserOutlined, MailOutlined } from '@ant-design/icons';
import { UserModalProps, UserFormData } from '../types';

const UserModal: React.FC<UserModalProps> = ({ open, onClose, onSubmit, user, mode }) => {
  const [form] = Form.useForm<UserFormData>();

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && user) {
        form.setFieldsValue({
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          email: user.email || '',
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, mode, user, form]);

  const handleOk = async (): Promise<void> => {
    try {
      const values = await form.validateFields();
      onSubmit(values);
      onClose();
    } catch (error) {
      console.log('Validation failed:', error);
    }
  };

  const handleCancel = (): void => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title={mode === 'create' ? 'Create User' : 'Edit User'}
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText={mode === 'create' ? 'Create' : 'Update'}
      cancelText="Cancel"
      width={500}
      className="user-modal"
    >
      <Form
        form={form}
        layout="vertical"
        name="userForm"
        autoComplete="off"
      >
        <Form.Item
          label="First Name"
          name="first_name"
          rules={[
            { required: true, message: 'First name is required' },
            { min: 2, message: 'First name must be at least 2 characters' },
            { whitespace: true, message: 'First name cannot be empty' },
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Enter first name"
            size="large"
          />
        </Form.Item>

        <Form.Item
          label="Last Name"
          name="last_name"
          rules={[
            { required: true, message: 'Last name is required' },
            { min: 2, message: 'Last name must be at least 2 characters' },
            { whitespace: true, message: 'Last name cannot be empty' },
          ]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Enter last name"
            size="large"
          />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Email is required' },
            { type: 'email', message: 'Email is invalid' },
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="Enter email address"
            size="large"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UserModal;