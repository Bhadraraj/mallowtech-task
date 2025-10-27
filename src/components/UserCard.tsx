import React from 'react';
import { Card, Avatar, Button, Space } from 'antd';
import { EditOutlined, DeleteOutlined, MailOutlined } from '@ant-design/icons';
import { UserCardProps } from '../types';

const UserCard: React.FC<UserCardProps> = ({ user, onEdit, onDelete }) => {
  return (
    <Card
      hoverable
      className="user-card-item"
    >
      <div className="user-card-avatar">
        <Avatar 
          src={user.avatar} 
          size={96}
          alt={`${user.first_name} ${user.last_name}`}
        />
      </div>
      
      <h3 className="user-card-name">
        {user.first_name} {user.last_name}
      </h3>
      
      <div className="user-card-email">
        <MailOutlined />
        <span>{user.email}</span>
      </div>

      <Space className="user-card-actions" style={{ width: '100%' }}>
        <Button
          type="primary"
          icon={<EditOutlined />}
          onClick={() => onEdit(user)}
          block
        >
          Edit
        </Button>
        <Button
          type="primary"
          danger
          icon={<DeleteOutlined />}
          onClick={() => onDelete(user)}
          block
        >
          Delete
        </Button>
      </Space>
    </Card>
  );
};

export default UserCard;